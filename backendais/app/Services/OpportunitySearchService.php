<?php

namespace App\Services;

use App\Jobs\RunDiscoveryJob;
use App\Models\Opportunity;
use App\Models\SearchQuery;
use Illuminate\Database\Eloquent\Builder;

class OpportunitySearchService
{
    public function __construct(
        protected NLPService $nlpService,
        protected FetchOpportunityService $fetchOpportunityService,
        protected CountryService $countryService,
    ) {
    }

    /**
     * @return array{keywords: string, category: ?string, country_scope: ?string, degree: ?string, fetch_query: string, funding: ?string, study_field: ?string, location_type: ?string, organization: ?string}
     */
    public function resolveFilters(string $queryStr, ?string $contextCategory, ?string $contextType): array
    {
        $nlp = $this->nlpService->extractKeywords($queryStr);

        $category = $nlp['category'] ?? $this->categoryFromPath($contextCategory) ?? null;

        $keywords = trim($nlp['keywords'] ?? '');
        if ($keywords === '' && $queryStr !== '') {
            $keywords = trim($queryStr);
        }

        $countryScope = $nlp['country'] ?? null;
        $degree = $nlp['degree'] ?? null;

        if ($contextType) {
            $type = strtolower($contextType);
            if (!$countryScope) {
                if ($type === 'national') {
                    $countryScope = 'Ethiopia';
                } elseif ($type === 'international') {
                    $countryScope = 'International';
                }
            }

            if (!$degree) {
                if ($type === 'undergraduate') {
                    $degree = 'Bachelor';
                } elseif (in_array($type, ['master', 'masters'], true)) {
                    $degree = 'Master';
                } elseif ($type === 'phd') {
                    $degree = 'PhD';
                }
            }
        }

        $fetchQuery = $this->buildFetchQuery($queryStr, $category, $contextType, $countryScope, $degree);

        return [
            'keywords' => $keywords,
            'category' => $category,
            'country_scope' => $countryScope,
            'degree' => $degree,
            'funding' => $nlp['funding'] ?? null,
            'study_field' => $nlp['study_field'] ?? null,
            'location_type' => $nlp['location_type'] ?? null,
            'organization' => $nlp['organization'] ?? null,
            'fetch_query' => $fetchQuery,
        ];
    }

    public function buildQuery(array $filters): Builder
    {
        $query = Opportunity::with(['category', 'country', 'organization'])
            ->where('status', 'active')
            ->where('deadline_status', '!=', 'expired')
            ->where('verification_status', '!=', 'suspicious')
            ->where('ethiopian_eligibility', '!=', 'not_eligible')
            ->where(function (Builder $q) {
                $q->whereNull('deadline')
                    ->orWhereDate('deadline', '>=', now()->toDateString());
            });

        $keywords = $filters['keywords'] ?? '';
        if ($keywords !== '') {
            $keywordArray = array_filter(preg_split('/\s+/', $keywords));
            if (count($keywordArray) > 0) {
                $query->where(function (Builder $q) use ($keywordArray) {
                    foreach ($keywordArray as $word) {
                        $like = '%' . $word . '%';
                        $q->orWhere('title', 'ILIKE', $like)
                            ->orWhere('description', 'ILIKE', $like)
                            ->orWhere('requirements', 'ILIKE', $like)
                            ->orWhere('study_field', 'ILIKE', $like)
                            ->orWhere('benefits', 'ILIKE', $like);
                    }
                });
            }
        }

        if (!empty($filters['category'])) {
            $category = $filters['category'];
            $query->whereHas('category', function (Builder $q) use ($category) {
                $q->where('name', $category);
            });
        }

        if (!empty($filters['country_scope'])) {
            $this->applyCountryScope($query, $filters['country_scope']);
        }

        if (!empty($filters['organization'])) {
            $org = $filters['organization'];
            $query->whereHas('organization', function (Builder $q) use ($org) {
                $q->where('name', 'ILIKE', '%' . $org . '%');
            });
        }

        if (!empty($filters['degree'])) {
            $degree = $filters['degree'];
            $query->where(function (Builder $q) use ($degree) {
                $like = '%' . $degree . '%';
                $q->where('degree', 'ILIKE', $like)
                    ->orWhere('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like);
            });
        }

        if (!empty($filters['funding'])) {
            $funding = $filters['funding'];
            $query->where(function (Builder $q) use ($funding) {
                $like = '%' . $funding . '%';
                $q->where('funding', 'ILIKE', $like)
                    ->orWhere('benefits', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like);
            });
        }

        if (!empty($filters['study_field'])) {
            $field = $filters['study_field'];
            $query->where(function (Builder $q) use ($field) {
                $like = '%' . $field . '%';
                $q->where('study_field', 'ILIKE', $like)
                    ->orWhere('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like);
            });
        }

        if (!empty($filters['location_type'])) {
            $query->where('location_type', strtolower($filters['location_type']));
        }

        return $query
            ->orderByRaw("CASE WHEN ethiopian_eligibility = 'eligible' THEN 0 WHEN ethiopian_eligibility = 'potentially_eligible' THEN 1 ELSE 2 END")
            ->orderByDesc('trust_score')
            ->orderByDesc('created_at');
    }

    public function search(string $queryStr, ?string $contextCategory, ?string $contextType, int $limit = 20): array
    {
        $filters = $this->resolveFilters($queryStr, $contextCategory, $contextType);
        $dbQuery = $this->buildQuery($filters);
        $results = (clone $dbQuery)->limit($limit)->get();
        $count = $results->count();

        $threshold = (int) config('opportunity.min_results_threshold', 5);
        $highRelevance = $this->isHighRelevance($results, $filters);

        if ($count >= $threshold && $highRelevance) {
            return [
                'source' => 'database',
                'status' => 'ok',
                'count' => $count,
                'data' => $results,
                'searching_sources' => false,
            ];
        }

        $isExplicitUserSearch = !empty(trim($queryStr));
        $recentSearch = $this->markSearchRun($queryStr, $contextCategory, $contextType, $filters);

        if ($isExplicitUserSearch && $recentSearch === 'started' && $filters['fetch_query'] !== '') {
            $this->dispatchDiscovery($filters);

            return [
                'source' => 'database_and_web',
                'status' => 'ok',
                'count' => $count,
                'data' => $results,
                'searching_sources' => true,
                'web_discovery_started' => true,
                'message' => 'Not enough validated results found yet. Searching additional sources...',
            ];
        }

        if ($isExplicitUserSearch && $recentSearch === 'running') {
            return [
                'source' => 'database_and_web',
                'status' => 'ok',
                'count' => $count,
                'data' => $results,
                'searching_sources' => true,
                'web_discovery_started' => false,
                'message' => 'Still searching additional sources...',
            ];
        }

        return [
            'source' => 'database',
            'status' => 'ok',
            'count' => $count,
            'data' => $results,
            'searching_sources' => false,
        ];
    }

    /**
     * Rate-limited marker for a user-triggered web discovery.
     *
     * @return string 'started' | 'running' | 'throttled'
     */
    protected function markSearchRun(string $queryStr, ?string $contextCategory, ?string $contextType, array $filters): string
    {
        $fetchKey = md5(json_encode([$queryStr, $contextCategory, $contextType, $filters['fetch_query']]));
        $record = SearchQuery::where('query', 'search:' . $fetchKey)->first();

        if ($record && $record->last_run && $record->last_run->gte(now()->subMinutes(15))) {
            return 'running';
        }

        SearchQuery::updateOrCreate(
            ['query' => 'search:' . $fetchKey],
            ['last_run' => now(), 'active' => true]
        );

        return 'started';
    }

    protected function dispatchDiscovery(array $filters): void
    {
        try {
            $queries = $this->fetchOpportunityService->generateQueriesForSearch(
                $filters['keywords'] ?? '',
                $filters['category'] ?? null,
                [
                    'degree' => $filters['degree'] ?? null,
                    'study_field' => $filters['study_field'] ?? null,
                    'country_scope' => $filters['country_scope'] ?? null,
                ]
            );

            // Keep the on-demand discovery cheap: a handful of queries.
            $queries = array_slice($queries, 0, 8);

            if (!empty($queries)) {
                RunDiscoveryJob::dispatch($queries, 4);
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Web discovery dispatch failed: ' . $e->getMessage());
        }
    }

    private function isHighRelevance($results, array $filters): bool
    {
        if ($results->count() === 0 || empty($filters['keywords'])) {
            return true;
        }

        $keywordArray = array_filter(preg_split('/\s+/', strtolower($filters['keywords'])));
        if (empty($keywordArray)) {
            return true;
        }

        $matchCount = 0;
        foreach ($results as $result) {
            $titleLower = strtolower($result->title);
            foreach ($keywordArray as $word) {
                if (str_contains($titleLower, $word)) {
                    $matchCount++;
                    break;
                }
            }
        }

        return $matchCount >= ($results->count() / 2);
    }

    private function categoryFromPath(?string $path): ?string
    {
        if (!$path) {
            return null;
        }
        $p = strtolower($path);
        if (str_contains($p, 'scholarship')) {
            return 'Scholarship';
        }
        if (str_contains($p, 'internship')) {
            return 'Internship';
        }
        if (str_contains($p, 'job')) {
            return 'Job';
        }

        return null;
    }

    private function buildFetchQuery(
        string $queryStr,
        ?string $category,
        ?string $contextType,
        ?string $countryScope,
        ?string $degree
    ): string {
        if (trim($queryStr) !== '') {
            $parts = [trim($queryStr)];
            if ($category && !str_contains(strtolower($queryStr), strtolower($category))) {
                $parts[] = strtolower($category);
            }
            if ($degree && !str_contains(strtolower($queryStr), strtolower($degree))) {
                $parts[] = strtolower($degree);
            }
            if ($countryScope === 'Ethiopia' && !str_contains(strtolower($queryStr), 'ethiopia')) {
                $parts[] = 'in Ethiopia';
            } elseif ($countryScope === 'International' && !str_contains(strtolower($queryStr), 'international')) {
                $parts[] = 'international abroad';
            }

            return implode(' ', $parts);
        }

        $segments = [];
        if ($degree) {
            $segments[] = match (strtolower($degree)) {
                'bachelor' => 'undergraduate bachelor',
                'master', 'masters' => 'masters graduate',
                'phd' => 'phd doctoral',
                default => strtolower($degree),
            };
        }
        if ($category) {
            $segments[] = strtolower($category);
        } else {
            $segments[] = 'scholarship internship job opportunities';
        }
        if ($countryScope === 'Ethiopia') {
            $segments[] = 'in Ethiopia';
        } elseif ($countryScope === 'International') {
            $segments[] = 'international abroad';
        } elseif ($contextType && in_array(strtolower($contextType), ['national', 'international'], true)) {
            $segments[] = strtolower($contextType) === 'national' ? 'in Ethiopia' : 'international abroad';
        }

        return implode(' ', $segments);
    }

    private function applyCountryScope(Builder $query, string $countryScope): void
    {
        if (strtolower($countryScope) === 'international') {
            $query->where(function (Builder $q) {
                $q->whereHas('country', function (Builder $c) {
                    $c->where('name', '!=', 'Ethiopia');
                })->orWhereNull('country_id');
            });
            return;
        }

        if (strtolower($countryScope) === 'worldwide') {
            return;
        }

        $countryId = $this->countryService->resolveCountryId($countryScope);

        if ($countryId) {
            $query->where('country_id', $countryId);
            return;
        }

        if (strcasecmp($countryScope, 'Ethiopia') === 0) {
            $query->whereHas('country', function (Builder $c) {
                $c->where('name', 'ILIKE', '%Ethiopia%');
            });
            return;
        }

        $query->whereHas('country', function (Builder $c) use ($countryScope) {
            $c->where('name', 'ILIKE', '%' . $countryScope . '%');
        });
    }
}
