<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\ApplicationVerifier;
use App\Services\DeadlineService;
use App\Services\TrustScoreService;
use App\Services\WebPageFetcher;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class MonitorOpportunities extends Command
{
    protected $signature = 'opportunities:monitor
        {--limit=200 : Maximum opportunities to revalidate per run}';

    protected $description = 'Revalidate active opportunities: deadlines, official URLs and application URLs';

    public function handle(
        DeadlineService $deadlineService,
        ApplicationVerifier $applicationVerifier,
        WebPageFetcher $webPageFetcher,
        TrustScoreService $trustScoreService
    ): int {
        $limit = (int) $this->option('limit');

        $opportunities = Opportunity::where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('last_checked_at')
                    ->orWhere('last_checked_at', '<', now()->subHours(24));
            })
            ->orderBy('last_checked_at')
            ->limit($limit)
            ->get();

        $this->info("Revalidating {$opportunities->count()} active opportunities...");

        $checked = 0;
        foreach ($opportunities as $opportunity) {
            $checked++;

            // 1. Deadline validation
            try {
                $deadlineService->revalidate($opportunity);
            } catch (\Exception $e) {
                Log::error('Monitor: deadline check failed', ['id' => $opportunity->id, 'error' => $e->getMessage()]);
                continue;
            }

            // Skip deeper checks for expired opportunities
            if ($opportunity->fresh()->deadline_status === 'expired') {
                continue;
            }

            // 2. Official URL check + major-change detection
            $officialUrl = $opportunity->official_url ?? $opportunity->source_url;
            if ($officialUrl) {
                $result = $webPageFetcher->fetch($officialUrl);
                if (!$result['success']) {
                    $opportunity->update([
                        'source_verification_status' => 'needs_verification',
                        'source_verification_reason' => 'Official URL became unreachable: ' . ($result['error'] ?? 'unknown'),
                        'last_checked_at' => now(),
                    ]);
                } else {
                    $data = [
                        'canonical_url' => $result['final_url'] ?: $opportunity->canonical_url,
                        'last_checked_at' => now(),
                    ];

                    // Fingerprint the page content so a major rewrite of the
                    // official listing is flagged for re-review.
                    $content = $result['content'] ?? null;
                    if (is_string($content) && trim($content) !== '') {
                        $hash = md5($content);
                        if ($opportunity->content_hash && $opportunity->content_hash !== $hash) {
                            $data['content_hash'] = $hash;
                            $data['source_verification_status'] = 'needs_verification';
                            $data['source_verification_reason'] = 'Official page content changed since last check; re-review recommended.';
                        } else {
                            $data['content_hash'] = $hash;
                        }

                        // Repair path: if deadline or raw deadline was missing, re-extract from live content
                        if (!$opportunity->deadline || !$opportunity->deadline_raw) {
                            try {
                                $deadlineService->revalidate($opportunity, $content);
                            } catch (\Exception $e) {
                                Log::warning('Monitor: content deadline re-extraction failed', ['id' => $opportunity->id, 'error' => $e->getMessage()]);
                            }
                        }
                    }

                    $opportunity->update($data);
                }
            }

            // 3. Application URL check
            if ($opportunity->fresh()->apply_url) {
                $application = $applicationVerifier->verify(
                    $opportunity->fresh()->apply_url,
                    $opportunity->fresh()->source_url,
                    $opportunity->fresh()->official_url ? parse_url($opportunity->fresh()->official_url, PHP_URL_HOST) : null
                );

                $opportunity->update([
                    'apply_url' => $application['application_url'] ?? $opportunity->fresh()->apply_url,
                    'application_url_verified' => $application['application_url_verified'],
                    'application_domain' => $application['application_domain'],
                    'application_verification_reason' => $application['application_verification_reason'],
                    'application_checked_at' => $application['checked_at'],
                    'last_checked_at' => now(),
                ]);
            }

            // 4. Recompute the trust score from the latest evidence so a broken
            //    official/application link downgrades verification accordingly.
            try {
                $this->recomputeTrust($opportunity, $trustScoreService);
            } catch (\Exception $e) {
                Log::error('Monitor: trust re-score failed', ['id' => $opportunity->id, 'error' => $e->getMessage()]);
            }

            if ($checked % 25 === 0) {
                $this->info("  ...processed {$checked} opportunities");
            }
        }

        $this->info("Monitor finished. Processed {$checked} opportunities.");

        return self::SUCCESS;
    }

    /**
     * Recompute trust_score / verification_status from the fields the monitor
     * just revalidated. When application-URL checking is disabled, application
     * evidence is left untouched so records are not penalized for a disabled check.
     */
    protected function recomputeTrust(Opportunity $opportunity, TrustScoreService $trustScoreService): void
    {
        $fresh = $opportunity->fresh();
        $applicationChecked = (bool) config('opportunity.verify_application_urls', true);
        $trustedSource = \App\Models\TrustedSource::isDomainTrusted($fresh->official_url ?? $fresh->source_url);

        $trust = $trustScoreService->score([
            'official_source_verified' => in_array($fresh->source_verification_status, ['verified', 'trusted'], true),
            'trusted_source' => $trustedSource !== null,
            'official_opportunity_page' => $fresh->source_verification_status === 'verified',
            'application_url_verified' => $applicationChecked ? (bool) $fresh->application_url_verified : null,
            'credible_application_domain' => $applicationChecked ? (bool) $fresh->application_url_verified : null,
            'external_application_domain' => $applicationChecked && !empty($fresh->apply_url) && !$fresh->application_url_verified,
            'deadline_found' => $fresh->deadline_status !== 'unavailable',
            'rolling_deadline' => $fresh->deadline_status === 'active' && $fresh->deadline === null,
            'eligibility_found' => $fresh->ethiopian_eligibility !== 'unknown',
            'suspicious_domain' => $fresh->source_verification_status === 'suspicious',
            'inconsistent_organization' => $fresh->source_verification_status === 'suspicious',
            'broken_application_link' => $applicationChecked && !empty($fresh->apply_url) && !$fresh->application_url_verified,
        ]);

        $status = $trust['verification_status'] === 'suspicious' ? 'draft' : 'active';

        $opportunity->update([
            'trust_score' => $trust['trust_score'],
            'verification_status' => $trust['verification_status'],
            'verification_reasons' => $trust['verification_reasons'],
            'status' => $status,
            'last_checked_at' => now(),
        ]);
    }
}
