<?php

namespace App\Services;

use App\Models\Opportunity;
use Illuminate\Database\Eloquent\Builder;

class OpportunitySearchService
{
    public function __construct(
        protected NLPService $nlpService,
        protected FetchOpportunityService $fetchOpportunityService,
        protected CountryService $countryService
    ) {}

    /**
     * @return array{keywords: string, category: ?string, country_scope: ?string, degree: ?string, fetch_query: string, funding: ?string, study_field: ?string, location_type: ?string, organization: ?string}
     */
    public function resolveFilters(string $queryStr, ?string $contextCategory, ?string $contextType): array
    {
        $nlp = $this->nlpService->extractKeywords($queryStr);

        // NLP extraction overrides context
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

        return $query->latest();
    }

    public function search(string $queryStr, ?string $contextCategory, ?string $contextType, int $limit = 20): array
    {
        $filters = $this->resolveFilters($queryStr, $contextCategory, $contextType);
        $dbQuery = $this->buildQuery($filters);
        $results = (clone $dbQuery)->limit($limit)->get();
        $count = $results->count();

        // Relevance Check
        $highRelevance = true;
        if ($count > 0 && !empty($filters['keywords'])) {
            $keywordArray = array_filter(preg_split('/\s+/', strtolower($filters['keywords'])));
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
            if ($matchCount < ($count / 2)) {
                $highRelevance = false;
            }
        }

        if ($count >= 5 && $highRelevance) {
            return [
                'source' => 'database',
                'status' => 'ok',
                'count' => $count,
                'data' => $results,
            ];
        }

        $fetchKey = md5(json_encode([$queryStr, $contextCategory, $contextType, $filters['fetch_query']]));
        $recentSearch = \App\Models\SearchQuery::where('query', 'search:' . $fetchKey)
            ->where('last_run', '>=', now()->subMinutes(15))
            ->exists();

        $isExplicitUserSearch = !empty(trim($queryStr));

        if (!$recentSearch && $filters['fetch_query'] !== '') {
            \App\Models\SearchQuery::updateOrCreate(
                ['query' => 'search:' . $fetchKey],
                ['last_run' => now(), 'active' => true]
            );

            // Only trigger real-time AI fetch if the user explicitly typed a search term.
            // Generic filter clicks (e.g. clicking the "National" tab) just query the DB.
            if ($isExplicitUserSearch) {
                try {
                    $this->fetchOpportunityService->fetchForQuery($filters['fetch_query'], 5, true);
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::error('Web search failed: ' . $e->getMessage());
                }

                $results = (clone $dbQuery)->limit($limit)->get();
                $count = $results->count();
            }
        }

        return [
            'source' => ($isExplicitUserSearch && $count > 0) ? 'database_and_web' : 'database',
            'status' => 'ok',
            'count' => $count,
            'data' => $results,
        ];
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

