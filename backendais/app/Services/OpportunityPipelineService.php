<?php

namespace App\Services;

use App\Helpers\ExtractionHelper;
use App\Jobs\GenerateOpportunityEmbedding;
use App\Models\Category;
use App\Models\Opportunity;
use App\Models\ProcessedUrl;
use Illuminate\Support\Facades\Log;

class OpportunityPipelineService
{
    public function __construct(
        private WebPageFetcher $webPageFetcher,
        private OpportunityExtractionService $extractionService,
        private EligibilityService $eligibilityService,
        private OfficialSourceVerifier $officialSourceVerifier,
        private ApplicationVerifier $applicationVerifier,
        private DeadlineService $deadlineService,
        private DuplicateService $duplicateService,
        private TrustScoreService $trustScoreService,
        private FraudDetectionService $fraudDetectionService,
        private CountryService $countryService,
        private OrganizationService $organizationService,
    ) {
    }

    /**
     * Run the full discovery + validation pipeline for a single candidate URL.
     *
     * @return array{status:string, opportunity:?Opportunity, reason:string}
     */
    public function processCandidate(string $url, ?string $title = null, ?string $snippet = null, string $strategy = 'web', bool $runSync = false): array
    {
        $url = trim($url);

        if (!$this->webPageFetcher->isValidUrl($url)) {
            $this->recordProcessed($url, 'failed', 'invalid_url');
            return ['status' => 'invalid_url', 'opportunity' => null, 'reason' => 'Invalid URL'];
        }

        if ($this->recentlyProcessed($url)) {
            return ['status' => 'already_processed', 'opportunity' => null, 'reason' => 'URL already processed recently'];
        }

        // 1. Fetch webpage
        $fetch = $this->webPageFetcher->fetch($url);
        $finalUrl = $url;
        $content = null;

        if ($fetch['success']) {
            $finalUrl = $fetch['final_url'] ?: $url;
            $content = $fetch['content'];
        } elseif (!empty($snippet) && strlen(trim($snippet)) >= 30) {
            // Fallback: If webpage fetch is blocked (403, anti-bot, robots.txt) or timed out,
            // use the search snippet and title so valuable opportunities from protected domains
            // (e.g. daad.de, ox.ac.uk) are still extracted!
            Log::info('WebPageFetcher failed, falling back to title and search snippet', [
                'url' => $url,
                'error' => $fetch['error'] ?? 'fetch_failed',
            ]);
            $content = trim(($title ? "$title\n\n" : '') . $snippet);
            $finalUrl = $url;
        } else {
            $this->recordProcessed($url, 'failed', $fetch['error']);
            return ['status' => 'fetch_failed', 'opportunity' => null, 'reason' => $fetch['error'] ?? 'Fetch failed'];
        }

        // 2. AI extraction
        $extraction = $this->extractionService->extract($content, $finalUrl);
        if (!$extraction['success']) {
            $this->recordProcessed($url, 'failed', $extraction['error'] ?? 'Extraction failed', $extraction['classification'] ?? 'invalid');
            return ['status' => 'extraction_failed', 'opportunity' => null, 'reason' => $extraction['error'] ?? 'Extraction failed'];
        }

        $data = $extraction['data'];

        // 3. Deadline validation (reject expired new candidates)
        $rawDeadline = $data['deadline_raw'] ?? $data['deadline'] ?? null;
        $category = $data['opportunity_type'] ?? null;

        if (empty($data['deadline']) && empty($rawDeadline) && !empty($content)) {
            $pageExtracted = $this->extractionService->extractDeadlinesFromContent($content);
            if ($pageExtracted['deadline'] !== null) {
                $data['deadline'] = $pageExtracted['deadline'];
                $rawDeadline = $pageExtracted['deadline_raw'];
            } elseif ($pageExtracted['deadline_raw'] !== null) {
                $rawDeadline = $pageExtracted['deadline_raw'];
            }
        }

        $deadlineResult = $this->deadlineService->validate(
            $data['deadline'] ?? null,
            $rawDeadline,
            $data['published_at'] ?? null,
            $category
        );
        if ($deadlineResult['status'] === 'expired') {
            $this->recordProcessed($url, 'skipped', 'expired_deadline', 'expired');
            return ['status' => 'expired', 'opportunity' => null, 'reason' => $deadlineResult['reason']];
        }

        // 4. Ethiopian eligibility
        $eligibility = $this->eligibilityService->determine($data);

        // 5. Official source verification
        $officialSource = $this->officialSourceVerifier->verify(
            $data['organization'] ?? null,
            $finalUrl,
            $data['official_url'] ?? null
        );

        // 6. Application URL verification
        $application = $this->applicationVerifier->verify(
            $data['application_url'] ?? null,
            $finalUrl,
            $this->domainOf($officialSource['official_url'] ?? $finalUrl)
        );

        // 7. Fraud indicators (negative signals for trust scoring)
        $fraud = $this->fraudDetectionService->validateOpportunity([
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'organization' => $data['organization'] ?? null,
            'official_url' => $application['application_url'] ?? $finalUrl,
            'requirements' => $data['eligibility_requirements'] ?? null,
            'benefits' => null,
            'funding' => $data['funding'] ?? null,
        ]);

        // 8. Trust score
        $trustedSource = $this->trustedSourceForUrl($officialSource['official_url'] ?? $finalUrl);
        $trust = $this->trustScoreService->score([
            'official_source_verified' => in_array($officialSource['status'], ['verified', 'trusted'], true),
            'trusted_source' => $trustedSource !== null,
            'official_opportunity_page' => $officialSource['status'] === 'verified',
            'application_url_verified' => $application['application_url_verified'],
            'credible_application_domain' => $application['application_url_verified'],
            'external_application_domain' => !$application['application_url_verified'] && $application['application_url'] !== null,
            'deadline_found' => $deadlineResult['status'] !== 'unavailable',
            'rolling_deadline' => $deadlineResult['status'] === 'active' && $deadlineResult['deadline'] === null,
            'eligibility_found' => $eligibility['status'] !== 'unknown',
            'field_found' => !empty($data['field']) || !empty($data['study_level']),
            'suspicious_domain' => $officialSource['status'] === 'suspicious',
            'suspicious_payment' => !$fraud['is_legitimate'] && $this->hasPaymentRisk($fraud['risk_factors'] ?? []),
            'inconsistent_organization' => $officialSource['status'] === 'suspicious',
            'broken_application_link' => $application['application_url'] !== null && !$application['application_url_verified'],
        ]);

        // 9. Deduplication
        $duplicate = $this->duplicateService->findDuplicate([
            'source_url' => $finalUrl,
            'canonical_url' => $finalUrl,
            'official_url' => $officialSource['official_url'] ?? $finalUrl,
            'application_url' => $application['application_url'],
            'organization_id' => $data['organization'] ? $this->organizationService->resolveOrganizationId($data['organization']) : null,
            'title' => $data['title'] ?? null,
            'deadline' => $deadlineResult['deadline'],
        ]);

        // 10. Save / update
        $data['_strategy'] = $strategy;
        $opportunity = $this->saveOpportunity($data, $finalUrl, $eligibility, $officialSource, $application, $deadlineResult, $trust, $title, $snippet, $runSync);

        if ($trustedSource) {
            $trustedSource->incrementOpportunitiesFound();
        }

        $this->recordProcessed($url, 'processed', null, $opportunity->opportunity_type ?? null, $finalUrl);

        if ($duplicate) {
            return ['status' => 'updated_duplicate', 'opportunity' => $opportunity, 'reason' => 'Updated existing opportunity'];
        }

        return ['status' => 'saved', 'opportunity' => $opportunity, 'reason' => 'Opportunity saved'];
    }

    protected function saveOpportunity(
        array $data,
        string $finalUrl,
        array $eligibility,
        array $officialSource,
        array $application,
        array $deadlineResult,
        array $trust,
        ?string $searchTitle,
        ?string $searchSnippet,
        bool $runSync = false
    ): Opportunity {
        $rawType = $this->extractionService->normalizeOpportunityType($data['opportunity_type'] ?? null) ?? 'Job';
        $type = ExtractionHelper::refineCategory($rawType, $data['title'] ?? $searchTitle);
        $category = Category::firstOrCreate(
            ['name' => $type],
            ['slug' => strtolower($type), 'is_active' => true]
        );

        $organizationId = $data['organization']
            ? $this->organizationService->resolveOrganizationId($data['organization'])
            : null;
        $organizationId = $organizationId ?? $this->organizationService->resolveOrganizationId('Various Organizations');

        $countryId = $this->countryService->resolveCountryId($data['location'] ?? null);
        if (!$countryId) {
            $countryId = ExtractionHelper::extractCountryFromLocation($data['location'] ?? null, $this->countryService);
        }

        $studyLevel = $data['study_level'] ?? null;
        $funding = $data['funding'] ?? null;
        $studyField = $data['field'] ?? null;
        $locationType = $this->detectLocationType($data['location'] ?? ($data['description'] ?? ''));

        $requirements = array_filter([
            $data['education_requirements'] ?? null,
            $data['experience_requirements'] ?? null,
            $data['language_requirements'] ?? null,
        ], fn ($v) => is_string($v) && trim($v) !== '');
        $requirements = $requirements ? implode("\n", $requirements) : null;

        $status = $trust['verification_status'] === 'suspicious' ? 'draft' : 'active';

        $s255 = fn ($v) => is_string($v) ? mb_substr($v, 0, 255) : $v;

        $values = [
            'organization_id' => $organizationId,
            'category_id' => $category->id,
            'country_id' => $countryId,
            'title' => $s255($data['title'] ?? $searchTitle),
            'normalized_title' => $s255($this->duplicateService->normalizeTitle($data['title'] ?? $searchTitle)),
            'description' => $data['description'] ?? $searchSnippet,
            'requirements' => $requirements,
            'eligibility' => $s255($data['eligibility_requirements'] ?? $data['citizenship_requirements'] ?? null),
            'funding' => $s255($funding),
            'deadline' => $deadlineResult['deadline'],
            'deadline_raw' => $deadlineResult['deadline_raw'],
            'deadline_status' => $deadlineResult['status'],
            'deadline_status_reason' => $deadlineResult['reason'],
            'official_url' => $s255($officialSource['official_url'] ?? $finalUrl),
            'source_url' => $s255($finalUrl),
            'canonical_url' => $s255($this->duplicateService->normalizeUrl($finalUrl)),
            'apply_url' => $s255($application['application_url']),
            'application_url_verified' => $application['application_url_verified'],
            'application_domain' => $s255($application['application_domain']),
            'application_verification_reason' => $s255($application['application_verification_reason']),
            'application_checked_at' => $application['checked_at'],
            'source_verification_status' => $officialSource['status'],
            'source_verification_reason' => $s255($officialSource['reason']),
            'ethiopian_eligibility' => $eligibility['status'],
            'eligibility_reasoning' => $eligibility['reasoning'],
            'eligible_countries' => $data['eligible_countries'] ?? [],
            'opportunity_type' => $type,
            'study_level' => $studyLevel,
            'degree' => $s255($studyLevel ?? ExtractionHelper::detectDegree(($data['title'] ?? '') . ' ' . ($data['description'] ?? ''))),
            'study_field' => $s255($studyField ?? ExtractionHelper::detectStudyField(($data['title'] ?? '') . ' ' . ($data['description'] ?? ''))),
            'location_type' => $locationType,
            'application_method' => $data['application_method'] ?? null,
            'published_at' => $data['published_at'] ?? null,
            'trust_score' => $trust['trust_score'],
            'verification_status' => $trust['verification_status'],
            'verification_reasons' => $trust['verification_reasons'],
            'last_checked_at' => now(),
            'status' => $status,
            'ai_summary' => json_encode([
                'location' => $data['location'] ?? null,
                'strategy' => $data['_strategy'] ?? null,
                'eligibility' => $eligibility['status'],
                'reasoning' => $eligibility['reasoning'],
                'extraction' => $data,
            ]),
        ];

        $duplicate = $this->duplicateService->findDuplicate([
            'source_url' => $finalUrl,
            'canonical_url' => $finalUrl,
            'official_url' => $officialSource['official_url'] ?? $finalUrl,
            'application_url' => $application['application_url'],
            'organization_id' => $organizationId,
            'title' => $values['title'],
            'deadline' => $deadlineResult['deadline'],
        ]);

        if ($duplicate) {
            $duplicate->update($values);
            
            // Generate embedding for updated opportunity
            if ($status === 'active' && config('opportunity.semantic_search_enabled')) {
                if ($runSync) {
                    GenerateOpportunityEmbedding::dispatchSync($duplicate->id);
                } else {
                    GenerateOpportunityEmbedding::dispatch($duplicate->id);
                }
            }
            
            return $duplicate;
        }

        try {
            $opportunity = Opportunity::create($values);
        } catch (\Illuminate\Database\QueryException $e) {
            // A concurrent save may have raced and inserted the same
            // source_url. Treat it as an update of the existing record rather
            // than losing the candidate.
            if ($this->isUniqueViolation($e)) {
                $existing = Opportunity::where('source_url', $values['source_url'] ?? null)->first();
                if ($existing) {
                    $existing->update($values);
                    if ($status === 'active' && config('opportunity.semantic_search_enabled')) {
                        if ($runSync) {
                            GenerateOpportunityEmbedding::dispatchSync($existing->id);
                        } else {
                            GenerateOpportunityEmbedding::dispatch($existing->id);
                        }
                    }
                    return $existing;
                }
            }
            throw $e;
        }

        if ($status === 'active' && config('opportunity.semantic_search_enabled')) {
            if ($runSync) {
                GenerateOpportunityEmbedding::dispatchSync($opportunity->id);
            } else {
                GenerateOpportunityEmbedding::dispatch($opportunity->id);
            }
        }

        return $opportunity;
    }

    protected function isUniqueViolation(\Illuminate\Database\QueryException $e): bool
    {
        return str_contains($e->getMessage(), '23505')
            || (bool) preg_match('/duplicate key value violates unique constraint/i', $e->getMessage());
    }

    protected function detectLocationType(string $text): ?string
    {
        $low = strtolower($text);
        if (str_contains($low, 'remote')) {
            return 'remote';
        }
        if (str_contains($low, 'hybrid')) {
            return 'hybrid';
        }
        if (str_contains($low, 'onsite')) {
            return 'onsite';
        }
        return null;
    }

    protected function domainOf(?string $url): ?string
    {
        if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
            return null;
        }
        return strtolower((string) parse_url($url, PHP_URL_HOST));
    }

    protected function trustedSourceForUrl(string $url): ?\App\Models\TrustedSource
    {
        return \App\Models\TrustedSource::isDomainTrusted($url);
    }

    protected function hasPaymentRisk(array $riskFactors): bool
    {
        foreach ($riskFactors as $risk) {
            $type = $risk['type'] ?? '';
            if ($type === 'suspicious_keywords') {
                $details = $risk['details'] ?? [];
                foreach ($details as $detail) {
                    if (in_array($detail, ['wire transfer', 'western union', 'processing fee', 'application fee', 'registration fee', 'pay to apply'], true)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    protected function recentlyProcessed(string $url): bool
    {
        $ttlDays = (int) config('opportunity.processed_url_ttl_days', 7);
        return ProcessedUrl::where('url', $url)
            ->where('status', 'processed')
            ->where('processed_at', '>=', now()->subDays($ttlDays))
            ->exists();
    }

    protected function recordProcessed(string $url, string $status, ?string $reason, ?string $resultType = null, ?string $canonicalUrl = null): void
    {
        try {
            ProcessedUrl::updateOrCreate(
                ['url' => $url],
                [
                    'canonical_url' => $canonicalUrl,
                    'status' => $status,
                    'result_type' => $resultType,
                    'failure_reason' => $reason,
                    'processed_at' => now(),
                ]
            );
        } catch (\Exception $e) {
            Log::error('Failed to record processed URL', ['url' => $url, 'error' => $e->getMessage()]);
        }
    }
}
