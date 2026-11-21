<?php

namespace App\Services;

use App\Jobs\RunDiscoveryJob;
use App\Models\Opportunity;
use App\Models\SearchQuery;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Log;

class OpportunitySearchService
{
    public function __construct(
        protected NLPService $nlpService,
        protected FetchOpportunityService $fetchOpportunityService,
        protected CountryService $countryService,
        protected SemanticSearchService $semanticSearchService,
    ) {
    }

    /**
     * @return array{keywords: string, category: ?string, country_scope: ?string, degree: ?string, degree_source: ?string, fetch_query: string, funding: ?string, study_field: ?string, location_type: ?string, organization: ?string, city: ?string, deadline_before: ?string}
     */
    public function resolveFilters(string $queryStr, ?string $contextCategory, ?string $contextType, array $extraFilters = []): array
    {
        $nlp = $this->nlpService->extractKeywords($queryStr);

        $category = $nlp['category'] ?? $this->categoryFromPath($contextCategory) ?? null;

        $keywords = trim($nlp['keywords'] ?? '');
        if ($keywords === '' && $queryStr !== '') {
            $keywords = trim($queryStr);
        }

        $countryScope = $extraFilters['country_scope'] ?? $nlp['country'] ?? null;
        $degree = $nlp['degree'] ?? null;
        $degreeSource = $degree !== null ? 'query' : null;
        $locationType = $extraFilters['location_type'] ?? $nlp['location_type'] ?? null;
        $city = $extraFilters['city'] ?? $nlp['city'] ?? null;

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
                    $degreeSource = 'route';
                } elseif (in_array($type, ['master', 'masters'], true)) {
                    $degree = 'Master';
                    $degreeSource = 'route';
                } elseif ($type === 'phd') {
                    $degree = 'PhD';
                    $degreeSource = 'route';
                }
            }
        }

        $fetchQuery = $this->buildFetchQuery($queryStr, $category, $contextType, $countryScope, $degree);

        return [
            'keywords' => $keywords,
            'category' => $category,
            'country_scope' => $countryScope,
            'degree' => $degree,
            'degree_source' => $degreeSource,
            'funding' => $nlp['funding'] ?? null,
            'study_field' => $nlp['study_field'] ?? null,
            'location_type' => $locationType,
            'organization' => $nlp['organization'] ?? $extraFilters['organization'] ?? null,
            'city' => $city,
            'deadline_before' => $extraFilters['deadline_before'] ?? null,
            'fetch_query' => $fetchQuery,
        ];
    }

    /**
     * Apply the degree filter.
     *
     * A degree that came from the browse route (the "Master's Degree" / "PhD"
     * navbar items) *defines* the page, so it may only match the structured
     * study level. Falling back to a free-text scan of title/description there
     * made one listing show up on both pages: the DAAD EPOS row is
     * degree=Master but its text says "Master's degree or (in rare cases) PhD",
     * so `%PhD%` matched it too.
     *
     * A degree parsed out of free text ("master's scholarships in germany")
     * stays loose, because the NLP pass is only a guess there.
     */
    protected function applyDegreeFilter(Builder $query, array $filters): void
    {
        $degree = $filters['degree'] ?? null;
        if (empty($degree)) {
            return;
        }

        $like = '%' . $degree . '%';
        $structuredOnly = ($filters['degree_source'] ?? null) === 'route';

        if ($structuredOnly) {
            $query->where(function (Builder $q) use ($like) {
                $q->where('degree', 'ILIKE', $like)
                    ->orWhere('study_level', 'ILIKE', $like);
            });
            return;
        }

        // For free-text queries, match records where degree/study_level matches,
        // or title/description mentions it, or degree is unclassified (null),
        // BUT strictly exclude records with conflicting degrees (e.g. Bachelor when Master is requested)!
        $conflictingDegrees = match (strtolower($degree)) {
            'master', 'masters' => ['Bachelor', 'Undergraduate'],
            'bachelor', 'undergraduate' => ['Master', 'PhD', 'Doctorate'],
            'phd', 'doctorate' => ['Bachelor', 'Undergraduate'],
            default => [],
        };

        $query->where(function (Builder $q) use ($like) {
            $q->where('degree', 'ILIKE', $like)
                ->orWhere('study_level', 'ILIKE', $like)
                ->orWhere('title', 'ILIKE', $like)
                ->orWhere('description', 'ILIKE', $like)
                ->orWhere(function (Builder $sub) {
                    $sub->whereNull('degree')->whereNull('study_level');
                });
        });

        if (!empty($conflictingDegrees)) {
            $query->where(function (Builder $q) use ($conflictingDegrees, $like) {
                $q->whereNull('degree')
                    ->orWhere(function (Builder $sub) use ($conflictingDegrees, $like) {
                        $sub->whereNotIn('degree', $conflictingDegrees)
                            ->orWhere('degree', 'ILIKE', $like);
                    });
            });
            $query->where(function (Builder $q) use ($conflictingDegrees, $like) {
                $q->whereNull('study_level')
                    ->orWhere(function (Builder $sub) use ($conflictingDegrees, $like) {
                        $sub->whereNotIn('study_level', $conflictingDegrees)
                            ->orWhere('study_level', 'ILIKE', $like);
                    });
            });
        }
    }

    public function buildQuery(array $filters): Builder
    {
        $query = Opportunity::with(['category', 'country', 'organization'])
            ->where('status', 'active')
            // Only exclude 'suspicious' verification status - let other statuses show
            ->where('verification_status', '!=', 'suspicious')
            // Include ALL eligibility statuses except not_eligible (unknown, potentially_eligible, eligible all show)
            ->where(function (Builder $q) {
                $q->whereNull('ethiopian_eligibility')
                    ->orWhereIn('ethiopian_eligibility', ['eligible', 'potentially_eligible', 'unknown']);
            })
            // Include all deadline statuses except expired (active, unavailable, rolling all show)
            ->where(function (Builder $q) {
                $q->whereNull('deadline_status')
                    ->orWhere('deadline_status', '!=', 'expired');
            })
            // Include opportunities with no deadline (rolling) OR future deadlines
            ->where(function (Builder $q) {
                $q->whereNull('deadline')
                    ->orWhere('deadline', '>=', now()->toDateString());
            });

        $keywords = $filters['keywords'] ?? '';
        if ($keywords !== '') {
            $rawKeywords = strtolower($keywords);
            $searchTerms = [];

            // Handle full stack variations
            if (str_contains($rawKeywords, 'full stack') || str_contains($rawKeywords, 'fullstack')) {
                $searchTerms[] = ['fullstack', 'full stack', 'full-stack'];
                $remaining = trim(str_replace(['full stack', 'fullstack'], '', $rawKeywords));
            } else {
                $remaining = $rawKeywords;
            }

            // Expand technical terms for better matching
            $technicalExpansions = [
                'developer' => ['developer', 'development', 'software engineer', 'engineering', 'programming'],
                'engineer' => ['engineer', 'engineering', 'developer'],
                'software' => ['software', 'developer', 'engineer', 'programming'],
                'frontend' => ['frontend', 'front-end', 'front end', 'ui', 'ux'],
                'backend' => ['backend', 'back-end', 'back end', 'server'],
                'react' => ['react', 'reactjs', 'react.js'],
                'node' => ['node', 'nodejs', 'node.js'],
                'python' => ['python', 'py'],
                'java' => ['java'],
                'javascript' => ['javascript', 'js'],
                'accounting' => ['accounting', 'accountant', 'finance', 'financial', 'bookkeeping', 'cfo', 'controller'],
                'finance' => ['finance', 'financial', 'accounting', 'accountant', 'investment', 'banking', 'fintech'],
                'economics' => ['economics', 'economist', 'economic'],
                'marketing' => ['marketing', 'marketer', 'digital marketing', 'branding'],
                'management' => ['management', 'manager', 'leadership', 'operations'],
            ];

            // Technical study fields that indicate technical roles
            $technicalStudyFields = [
                'computer science', 'software engineering', 'data science', 'information technology',
                'computer engineering', 'web development', 'mobile development', 'artificial intelligence',
                'machine learning', 'cybersecurity', 'cloud computing', 'devops',
                'accounting', 'finance', 'economics', 'financial analysis', 'business administration'
            ];

            $words = array_filter(preg_split('/\s+/', $remaining));
            foreach ($words as $w) {
                if (strlen($w) > 2 && !in_array($w, ['development', 'developer', 'jobs', 'job', 'remote'], true)) {
                    // Check if word has technical expansions
                    if (isset($technicalExpansions[$w])) {
                        $searchTerms[] = $technicalExpansions[$w];
                    } else {
                        $searchTerms[] = [$w];
                    }
                }
            }

            if (!empty($searchTerms)) {
                $query->where(function (Builder $q) use ($searchTerms) {
                    foreach ($searchTerms as $termGroup) {
                        $q->where(function (Builder $subQ) use ($termGroup) {
                            foreach ($termGroup as $term) {
                                $like = '%' . $term . '%';
                                $subQ->orWhere('title', 'ILIKE', $like)
                                    ->orWhere('description', 'ILIKE', $like)
                                    ->orWhere('requirements', 'ILIKE', $like)
                                    ->orWhere('study_field', 'ILIKE', $like)
                                    ->orWhere('benefits', 'ILIKE', $like)
                                    ->orWhereHas('category', function ($cQ) use ($like) {
                                        $cQ->where('name', 'ILIKE', $like);
                                    });
                            }
                        });
                    }
                });
            }
        }

        if (!empty($filters['category'])) {
            $category = $filters['category'];
            $query->whereHas('category', function (Builder $q) use ($category) {
                $q->where('name', 'ILIKE', '%' . $category . '%')
                  ->orWhere('slug', 'ILIKE', '%' . $category . '%');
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

        $this->applyDegreeFilter($query, $filters);

        if (!empty($filters['funding'])) {
            $funding = $filters['funding'];
            $like = '%' . $funding . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('funding', 'ILIKE', $like)
                    ->orWhere('benefits', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhereNull('funding');
            });

            if (str_contains(strtolower($funding), 'fully')) {
                $query->where(function (Builder $q) use ($like) {
                    $q->whereNull('funding')
                        ->orWhere(function (Builder $sub) use ($like) {
                            $sub->where('funding', 'NOT ILIKE', '%partial%')
                                ->orWhere('funding', 'ILIKE', $like);
                        });
                });
            }
        }

        if (!empty($filters['study_field'])) {
            $field = $filters['study_field'];
            $query->where(function (Builder $q) use ($field) {
                $like = '%' . $field . '%';
                $q->where('study_field', 'ILIKE', $like)
                    ->orWhere('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhere('requirements', 'ILIKE', $like);
            });
        }

        if (!empty($filters['location_type'])) {
            $query->where('location_type', strtolower($filters['location_type']));
        }

        if (!empty($filters['city'])) {
            $city = $filters['city'];
            $like = '%' . $city . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhere('eligibility', 'ILIKE', $like);
            });
        }

        if (!empty($filters['deadline_before'])) {
            $query->whereDate('deadline', '<=', $filters['deadline_before']);
        }

        return $query
            ->orderByRaw("CASE WHEN ethiopian_eligibility = 'eligible' THEN 0 WHEN ethiopian_eligibility = 'potentially_eligible' THEN 1 ELSE 2 END")
            ->orderByDesc('trust_score')
            ->orderByDesc('created_at');
    }

    public function buildFallbackQuery(array $filters, string $queryStr): Builder
    {
        $query = Opportunity::with(['category', 'country', 'organization'])
            ->where('status', 'active')
            ->where('verification_status', '!=', 'suspicious')
            // Include ALL eligibility statuses except not_eligible
            ->where(function (Builder $q) {
                $q->whereNull('ethiopian_eligibility')
                    ->orWhereIn('ethiopian_eligibility', ['eligible', 'potentially_eligible', 'unknown']);
            })
            // Include all deadline statuses except expired
            ->where(function (Builder $q) {
                $q->whereNull('deadline_status')
                    ->orWhere('deadline_status', '!=', 'expired');
            })
            ->where(function (Builder $q) {
                $q->whereNull('deadline')
                    ->orWhere('deadline', '>=', now()->toDateString());
            });

        $raw = strtolower(trim($queryStr));

        $query->where(function (Builder $q) use ($raw, $filters) {
            if (str_contains($raw, 'fullstack') || str_contains($raw, 'full stack')) {
                $q->orWhere('title', 'ILIKE', '%fullstack%')
                    ->orWhere('title', 'ILIKE', '%full stack%')
                    ->orWhere('title', 'ILIKE', '%full-stack%')
                    ->orWhere('description', 'ILIKE', '%fullstack%')
                    ->orWhere('description', 'ILIKE', '%full stack%');
            }

            if (str_contains($raw, 'developer') || str_contains($raw, 'development') || str_contains($raw, 'software') || str_contains($raw, 'programming')) {
                $q->orWhere('title', 'ILIKE', '%developer%')
                    ->orWhere('title', 'ILIKE', '%software%')
                    ->orWhere('title', 'ILIKE', '%programming%')
                    ->orWhere('description', 'ILIKE', '%developer%');
            }

            if (str_contains($raw, 'accounting') || str_contains($raw, 'finance') || str_contains($raw, 'financial')) {
                $q->orWhere('title', 'ILIKE', '%accounting%')
                    ->orWhere('title', 'ILIKE', '%accountant%')
                    ->orWhere('title', 'ILIKE', '%finance%')
                    ->orWhere('title', 'ILIKE', '%financial%')
                    ->orWhere('study_field', 'ILIKE', '%accounting%')
                    ->orWhere('study_field', 'ILIKE', '%finance%')
                    ->orWhere('description', 'ILIKE', '%accounting%')
                    ->orWhere('description', 'ILIKE', '%finance%');
            }

            if (!empty($filters['keywords'])) {
                $words = array_filter(preg_split('/\s+/', strtolower($filters['keywords'])));
                foreach ($words as $w) {
                    if (strlen($w) > 2) {
                        $like = '%' . $w . '%';
                        $q->orWhere('title', 'ILIKE', $like)
                            ->orWhere('description', 'ILIKE', $like);
                    }
                }
            }
        });

        if (!empty($filters['category'])) {
            $cat = $filters['category'];
            $query->whereHas('category', function (Builder $q) use ($cat) {
                $q->where('name', 'ILIKE', $cat);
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

        if (!empty($filters['location_type'])) {
            $query->where('location_type', strtolower($filters['location_type']));
        }

        $this->applyDegreeFilter($query, $filters);

        if (!empty($filters['funding'])) {
            $funding = $filters['funding'];
            $like = '%' . $funding . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('funding', 'ILIKE', $like)
                    ->orWhere('benefits', 'ILIKE', $like);
            });
        }

        if (!empty($filters['study_field'])) {
            $field = $filters['study_field'];
            $like = '%' . $field . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('study_field', 'ILIKE', $like)
                    ->orWhere('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhere('requirements', 'ILIKE', $like);
            });
        }

        if (!empty($filters['city'])) {
            $city = $filters['city'];
            $like = '%' . $city . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhere('eligibility', 'ILIKE', $like);
            });
        }

        if (!empty($filters['deadline_before'])) {
            $query->whereDate('deadline', '<=', $filters['deadline_before']);
        }

        return $query
            ->orderByRaw("CASE WHEN ethiopian_eligibility = 'eligible' THEN 0 WHEN ethiopian_eligibility = 'potentially_eligible' THEN 1 ELSE 2 END")
            ->orderByDesc('trust_score')
            ->orderByDesc('created_at');
    }

    /**
     * Build a query for HISTORICAL (past-deadline / expired) opportunities that
     * still match the user's filters. Used only as a fallback when too few ACTIVE
     * results are available. These records are always flagged separately so the
     * UI can clearly distinguish them from live, current opportunities.
     */
    public function buildHistoricalQuery(array $filters, string $queryStr): Builder
    {
        $query = Opportunity::with(['category', 'country', 'organization'])
            ->where(function (Builder $q) {
                $q->where('status', 'expired')
                    ->orWhere('deadline_status', 'expired');
            })
            ->where('verification_status', '!=', 'suspicious')
            // Include ALL eligibility statuses except not_eligible
            ->where(function (Builder $q) {
                $q->whereNull('ethiopian_eligibility')
                    ->orWhereIn('ethiopian_eligibility', ['eligible', 'potentially_eligible', 'unknown']);
            });

        $keywords = $filters['keywords'] ?? '';
        if ($keywords !== '') {
            $rawKeywords = strtolower($keywords);
            $searchTerms = [];

            if (str_contains($rawKeywords, 'full stack') || str_contains($rawKeywords, 'fullstack')) {
                $searchTerms[] = ['fullstack', 'full stack', 'full-stack'];
                $remaining = trim(str_replace(['full stack', 'fullstack'], '', $rawKeywords));
            } else {
                $remaining = $rawKeywords;
            }

            $words = array_filter(preg_split('/\s+/', $remaining));
            foreach ($words as $w) {
                if (strlen($w) > 2 && !in_array($w, ['development', 'developer', 'jobs', 'job'], true)) {
                    $searchTerms[] = [$w];
                }
            }

            if (!empty($searchTerms)) {
                $query->where(function (Builder $q) use ($searchTerms) {
                    foreach ($searchTerms as $termGroup) {
                        $q->orWhere(function (Builder $subQ) use ($termGroup) {
                            foreach ($termGroup as $term) {
                                $like = '%' . $term . '%';
                                $subQ->orWhere('title', 'ILIKE', $like)
                                    ->orWhere('description', 'ILIKE', $like)
                                    ->orWhere('requirements', 'ILIKE', $like)
                                    ->orWhere('study_field', 'ILIKE', $like)
                                    ->orWhere('benefits', 'ILIKE', $like)
                                    ->orWhereHas('category', function ($cQ) use ($like) {
                                        $cQ->where('name', 'ILIKE', $like);
                                    });
                            }
                        });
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

        if (!empty($filters['location_type'])) {
            $query->where('location_type', strtolower($filters['location_type']));
        }

        $this->applyDegreeFilter($query, $filters);

        if (!empty($filters['study_field'])) {
            $field = $filters['study_field'];
            $like = '%' . $field . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('study_field', 'ILIKE', $like)
                    ->orWhere('title', 'ILIKE', $like)
                    ->orWhere('description', 'ILIKE', $like)
                    ->orWhere('requirements', 'ILIKE', $like);
            });
        }

        return $query
            ->orderByRaw("CASE WHEN ethiopian_eligibility = 'eligible' THEN 0 WHEN ethiopian_eligibility = 'potentially_eligible' THEN 1 ELSE 2 END")
            ->orderByDesc('trust_score')
            ->orderByDesc('deadline')
            ->orderByDesc('created_at');
    }

    public function search(string $queryStr, ?string $contextCategory, ?string $contextType, int $limit = 20, array $extraFilters = []): array
    {
        $filters = $this->resolveFilters($queryStr, $contextCategory, $contextType, $extraFilters);
        $isExplicitUserSearch = !empty(trim($queryStr));

        // Use the resolved filters for primary search (do NOT drop degree/funding on primary search!)
        $searchFilters = $filters;

        $semanticResults = collect();
        $usedSemanticSearch = false;

        // Typed queries use the raw text as the semantic query. Hover / browse
        // pages (category + type, no text) get an equivalent semantic query
        // built from the resolved filters (e.g. "Scholarship PhD international")
        // so embeddings + the query-embedding cache also rank those results.
        $semanticQuery = $isExplicitUserSearch
            ? trim($queryStr)
            : $this->buildBrowseSemanticQuery($filters);

        if ($semanticQuery !== '' && config('opportunity.semantic_search_enabled')) {
            // Detect if this is a technical query or business/field-specific query
            $isTechnicalQuery = (bool) preg_match('/\b(fullstack|full\s+stack|developer|engineer|software|programming|frontend|backend|react|node|python|java|javascript|data\s+science|devops|cloud|ai\s+engineer)\b/i', $queryStr);
            $isBusinessQuery = (bool) preg_match('/\b(accounting|finance|economics|marketing|management|business|hr|human\s+resources|sales|operations)\b/i', $queryStr);

            // Typed searches use a relaxed gate so natural-language queries still
            // surface relevant-but-imperfect matches (0.55). For business/field-specific
            // queries, use a higher threshold to avoid irrelevant results.
            // Browse pages already hard-filter by category/degree/scope in SQL, so
            // embeddings only rank those rows and a 0 threshold keeps them from being dropped.
            $minSimilarity = $isExplicitUserSearch
                ? ($isBusinessQuery ? (float) config('opportunity.business_min_similarity', 0.65) : ($isTechnicalQuery ? (float) config('opportunity.technical_min_similarity', 0.55) : (float) config('opportunity.typed_min_similarity', 0.55)))
                : (float) config('opportunity.browse_min_similarity', 0.0);

            $semanticSearch = $this->semanticSearchService->search($semanticQuery, $searchFilters, $limit, $minSimilarity);

            if ($semanticSearch['success'] && $semanticSearch['data']->isNotEmpty()) {
                $semanticResults = $semanticSearch['data'];

                // If user specified a technical role query, prevent unrelated roles with marginal similarity from contaminating results
                if ($isTechnicalQuery) {
                    $techTerms = ['fullstack', 'full stack', 'developer', 'development', 'engineer', 'engineering', 'software', 'programming', 'frontend', 'backend', 'react', 'web dev', 'coding', 'computer science'];
                    $semanticResults = $semanticResults->filter(function ($opp) use ($techTerms) {
                        if (($opp->similarity_score ?? 0) >= 0.65) {
                            return true;
                        }
                        $haystack = strtolower(($opp->title ?? '') . ' ' . ($opp->study_field ?? '') . ' ' . ($opp->description ?? ''));
                        foreach ($techTerms as $term) {
                            if (str_contains($haystack, $term)) {
                                return true;
                            }
                        }
                        return false;
                    })->values();
                }

                // If user specified a business/finance query, filter out unrelated roles
                if ($isBusinessQuery) {
                    $businessTerms = ['accounting', 'accountant', 'finance', 'financial', 'economics', 'economist', 'marketing', 'management', 'business', 'hr', 'human resources', 'sales', 'operations', 'cfo', 'controller', 'investment', 'banking'];
                    $semanticResults = $semanticResults->filter(function ($opp) use ($businessTerms) {
                        if (($opp->similarity_score ?? 0) >= 0.70) {
                            return true;
                        }
                        $haystack = strtolower(($opp->title ?? '') . ' ' . ($opp->study_field ?? '') . ' ' . ($opp->description ?? ''));
                        foreach ($businessTerms as $term) {
                            if (str_contains($haystack, $term)) {
                                return true;
                            }
                        }
                        return false;
                    })->values();
                }

                $usedSemanticSearch = $semanticResults->isNotEmpty();
                Log::info('Semantic search successful', [
                    'query' => $semanticQuery,
                    'results_count' => $semanticResults->count(),
                ]);
            } else {
                Log::info('Semantic search failed or returned no matches, falling back to keyword search', [
                    'query' => $semanticQuery,
                    'reason' => $semanticSearch['reason'] ?? 'no_matches',
                ]);
            }
        }

        $keywordQuery = $this->buildQuery($searchFilters);
        $keywordResults = (clone $keywordQuery)->limit($limit)->get();

        $results = $this->mergeAndRankResults($semanticResults, $keywordResults, $usedSemanticSearch, $limit);

        $threshold = (int) config('opportunity.min_results_threshold', 3);
        
        // If still not enough results, try fallback query
        if ($results->count() < $threshold) {
            $fallbackQuery = $this->buildFallbackQuery($searchFilters, $queryStr);
            $fallbackResults = $fallbackQuery->limit($limit)->get();

            $weights = config('opportunity.search_weights', [
                'semantic' => 0.7,
                'keyword' => 0.2,
                'freshness' => 0.1,
            ]);

            $fallbackResults = $fallbackResults->map(function ($opportunity) use ($weights) {
                if (!isset($opportunity->hybrid_score)) {
                    $opportunity->hybrid_score = $this->scoreWithoutSemantic($opportunity, $weights);
                }
                return $opportunity;
            });

            if ($fallbackResults->count() > 0) {
                $existingIds = $results->pluck('id')->all();
                $merged = $results->concat($fallbackResults->reject(fn($item) => in_array($item->id, $existingIds, true)));
                $results = $merged->take($limit);
            }
        }

        $activeCount = $results->count();
        $searchMeta = $this->markSearchRun($queryStr, $contextCategory, $contextType, $filters);
        $webDiscoveryStarted = false;

        // If active DB results are below threshold, dispatch live web discovery.
        // This applies to typed searches AND hover/browse category pages: an
        // empty category page self-fills via the queue workers (rate-limited by
        // markSearchRun to one dispatch per 30s per category/type).
        if ($activeCount < $threshold && $searchMeta['state'] === 'started' && $filters['fetch_query'] !== '') {
            $this->dispatchDiscovery($filters);
            $webDiscoveryStarted = true;

            // Async mode: the job has not run yet, so there is nothing new to
            // re-query. Return the current DB results immediately (with
            // searching_sources=true) and let the frontend poll; the queue
            // worker saves the new opportunities + embeddings in the
            // background, and the next poll returns 5+ results.
            //
            // Sync mode (legacy): discovery already finished inline, so
            // re-query now to surface what it just saved.
            if (config('opportunity.sync_user_discovery', true)) {
                // Mark search as completed since discovery ran synchronously
                $fetchKey = md5(json_encode([$queryStr, $contextCategory, $contextType, $filters['fetch_query']]));
                SearchQuery::where('query', 'search:' . $fetchKey)->update(['active' => false]);
                
                $keywordQuery = $this->buildQuery($searchFilters);
                $keywordResults = (clone $keywordQuery)->limit($limit)->get();

                if (config('opportunity.semantic_search_enabled') && $semanticQuery !== '') {
                    $semanticSearch = $this->semanticSearchService->search($semanticQuery, $searchFilters, $limit, $minSimilarity);
                    if ($semanticSearch['success'] && $semanticSearch['data']->isNotEmpty()) {
                        $semanticResults = $semanticSearch['data'];
                        $usedSemanticSearch = true;
                    }
                }

                $results = $this->mergeAndRankResults($semanticResults, $keywordResults, $usedSemanticSearch, $limit);

                if ($results->count() < $threshold) {
                    $fallbackFilters = $this->broadenFiltersForFallback($searchFilters, $queryStr);
                    $fallbackQuery = $this->buildFallbackQuery($fallbackFilters, $queryStr);
                    $fallbackResults = $fallbackQuery->limit($limit)->get();
                    if ($fallbackResults->count() > 0) {
                        $existingIds = $results->pluck('id')->all();
                        $merged = $results->concat($fallbackResults->reject(fn($item) => in_array($item->id, $existingIds, true)));
                        $results = $merged->take($limit);
                    }
                }
                $activeCount = $results->count();
            }
        }

        // Keep expired opportunities in database as history ONLY - do not display them in user search results
        $data = $this->presentResults($results);
        
        // Determine if we should show "searching" message:
        // - In sync mode (default), discovery runs inline and completes before response
        // - So webDiscoveryStarted will be true if discovery was dispatched and completed
        // - Only show "searching" message if discovery was NOT dispatched OR running in async mode
        // - The key is: if webDiscoveryStarted is true, discovery completed, so no message
        $syncMode = config('opportunity.sync_user_discovery', true);
        $isSearchingSources = $searchMeta['active'] && $activeCount < $threshold && !$webDiscoveryStarted && !$syncMode;

        return [
            'source' => $usedSemanticSearch
                ? ($isSearchingSources ? 'semantic_database_and_web' : 'semantic_database')
                : ($isSearchingSources ? 'database_and_web' : 'database'),
            'status' => 'ok',
            'count' => $results->count(),
            'active_count' => $activeCount,
            'data' => $data,
            'searching_sources' => $isSearchingSources,
            'web_discovery_started' => $webDiscoveryStarted,
            'historical_fallback' => false,
            'semantic_search_used' => $usedSemanticSearch,
            'message' => $isSearchingSources
                ? ($contextCategory ? "Searching external sources for more $contextCategory..." : 'Searching external sources for live matching opportunities...')
                : null,
        ];
    }

    /**
     * Merge and rank semantic and keyword search results.
     *
     * Always assigns a numeric `hybrid_score` to every returned opportunity so
     * the API can expose a consistent `relevance_score`, even when the search
     * falls back to keyword-only results.
     */
    protected function mergeAndRankResults($semanticResults, $keywordResults, bool $usedSemantic, int $limit): \Illuminate\Support\Collection
    {
        $weights = config('opportunity.search_weights', [
            'semantic' => 0.7,
            'keyword' => 0.2,
            'freshness' => 0.1,
        ]);

        if (!$usedSemantic || $semanticResults->isEmpty()) {
            return $keywordResults->map(function ($opportunity) use ($weights) {
                $opportunity->hybrid_score = $this->scoreWithoutSemantic($opportunity, $weights);
                return $opportunity;
            })->sortByDesc('hybrid_score')->take($limit)->values();
        }

        $keywordIds = $keywordResults->pluck('id')->map(fn ($id) => (string) $id)->all();

        $merged = $semanticResults->concat($keywordResults);
        $scored = $merged->unique('id')->map(function ($opportunity) use ($semanticResults, $keywordIds, $weights) {
            $semanticScore = 0;
            $freshnessScore = 0;

            // Semantic score
            if ($opportunity->similarity_score ?? false) {
                $semanticScore = (float) $opportunity->similarity_score * $weights['semantic'];
            }

            // Freshness score (newer opportunities get higher score)
            if ($opportunity->created_at) {
                $daysOld = max(0, now()->diffInDays($opportunity->created_at));
                $freshnessScore = max(0, 1 - ($daysOld / 365)) * $weights['freshness'];
            }

            // Opportunities that appeared in the keyword query get the full keyword
            // weight; semantic-only discoveries get a smaller fraction so they are
            // not artificially penalised for the lack of an exact keyword match.
            $inKeywordResults = in_array((string) $opportunity->id, $keywordIds, true);
            $keywordScore = ($inKeywordResults ? 1.0 : 0.6) * $weights['keyword'];

            $opportunity->hybrid_score = $semanticScore + $keywordScore + $freshnessScore;
            return $opportunity;
        });

        return $scored->sortByDesc('hybrid_score')->take($limit)->values();
    }

    /**
     * Score without a semantic component (keyword + freshness only).
     */
    protected function scoreWithoutSemantic($opportunity, array $weights): float
    {
        $keywordScore = $weights['keyword'];
        $freshnessScore = 0;
        if ($opportunity->created_at) {
            $daysOld = max(0, now()->diffInDays($opportunity->created_at));
            $freshnessScore = max(0, 1 - ($daysOld / 365)) * $weights['freshness'];
        }
        return $keywordScore + $freshnessScore;
    }

    /**
     * Drop NLP-derived hard filters for the free-text fallback. Parsing
     * "software engineering internships" into category=Internship +
     * study_field=Engineering over-restricts the "close enough" fallback to
     * zero rows; semantic ranking already ran, so the fallback just needs to
     * broaden. Applies only to explicit user-typed queries, never hover/browse.
     *
     * However, if the user explicitly mentions category terms (job/internship/scholarship),
     * keep the category filter to prevent cross-category contamination (e.g., internships
     * showing when searching for jobs).
     */
    protected function broadenFiltersForFallback(array $filters, string $queryStr = ''): array
    {
        $queryLower = strtolower(trim($queryStr));

        // Check if user explicitly mentioned a category term
        $explicitCategory = str_contains($queryLower, 'job') ||
                           str_contains($queryLower, 'internship') ||
                           str_contains($queryLower, 'scholarship') ||
                           str_contains($queryLower, 'training') ||
                           str_contains($queryLower, 'competition') ||
                           str_contains($queryLower, 'contest') ||
                           str_contains($queryLower, 'hackathon');

        // If category was explicitly mentioned, keep it. Otherwise, drop it for broader search.
        if (!$explicitCategory) {
            unset($filters['category']);
        }

        // Always drop degree, study_field, and funding for broader fallback
        unset($filters['degree'], $filters['study_field'], $filters['funding']);

        return $filters;
    }

    /**
     * Shape search results for the API payload.
     *
     * Preserves the model's native serialisation shape so the existing React
     * frontend contract stays intact (`organization.name`, `apply_url`,
     * `official_url`, `source_url`, `deadline`, ...), and appends
     * `relevance_score`. Raw embedding vectors are never exposed.
     *
     * @param \Illuminate\Support\Collection $results
     * @return \Illuminate\Support\Collection
     */
    protected function presentResults($results): \Illuminate\Support\Collection
    {
        $weights = config('opportunity.search_weights', [
            'semantic' => 0.7,
            'keyword' => 0.2,
            'freshness' => 0.1,
        ]);

        return $results->map(function (Opportunity $opportunity) use ($weights) {
            $payload = $opportunity->toArray();

            $score = $opportunity->similarity_score
                ?? $opportunity->hybrid_score
                ?? null;

            $similarity = $opportunity->similarity_score ?? null;
            $payload['similarity_score'] = $similarity !== null ? round((float) $similarity, 4) : null;
            $payload['relevance_score'] = $score !== null ? round((float) $score, 4) : null;

            return $payload;
        })->values();
    }

    /**
     * Rate-limited marker for a user-triggered web discovery.
     *
     * @return array{state: string, active: bool}
     */
    protected function markSearchRun(string $queryStr, ?string $contextCategory, ?string $contextType, array $filters): array
    {
        $fetchKey = md5(json_encode([$queryStr, $contextCategory, $contextType, $filters['fetch_query']]));
        $record = SearchQuery::where('query', 'search:' . $fetchKey)->first();

        $now = now();
        if ($record && $record->last_run) {
            $lastRun = $record->last_run instanceof \Carbon\CarbonInterface
                ? $record->last_run
                : \Carbon\Carbon::parse($record->last_run);

            // Active in-flight discovery status window (10 seconds). Within this
            // window a discovery for this query is already running, so do not
            // fire a second one.
            $isActiveWindow = $lastRun->gte($now->copy()->subSeconds(10));
            // Cooldown window: 30 seconds before triggering another web search attempt
            // for the same query if results are still low/empty.
            $isRateLimited = $lastRun->gte($now->copy()->subSeconds(30));

            if ($isActiveWindow) {
                return ['state' => 'running', 'active' => true];
            }

            if ($isRateLimited) {
                return ['state' => 'throttled', 'active' => true];
            }

            // Reset the window and allow a fresh discovery run
            $record->update([
                'last_run' => $now,
                'active' => true,
            ]);

            return ['state' => 'started', 'active' => true];
        }

        SearchQuery::updateOrCreate(
            ['query' => 'search:' . $fetchKey],
            ['last_run' => $now, 'active' => true]
        );

        return ['state' => 'started', 'active' => true];
    }

    protected function dispatchDiscovery(array $filters): void
    {
        try {
            // National (Ethiopian) browse pages should pull Ethiopian postings
            // directly; the generic multi-strategy set leads with trusted/global/
            // job-board queries that rarely surface Ethiopian opportunities.
            $hasKeywords = !empty(trim($filters['keywords'] ?? ''));
            $isEthiopia = strtolower((string) ($filters['country_scope'] ?? '')) === 'ethiopia';
            $queries = ($isEthiopia && !$hasKeywords)
                ? $this->fetchOpportunityService->generateEthiopiaQueries(
                    $filters['category'] ?? null,
                    $filters['degree'] ?? null,
                    $filters['study_field'] ?? null
                )
                : $this->fetchOpportunityService->generateQueriesForSearch(
                    $filters['keywords'] ?? '',
                    $filters['category'] ?? null,
                    [
                        'degree' => $filters['degree'] ?? null,
                        'study_field' => $filters['study_field'] ?? null,
                        'country_scope' => $filters['country_scope'] ?? null,
                    ]
                );

            // Keep the on-demand discovery cheap: a handful of queries so the
            // free Gemini quota is not exhausted by a single low-result search.
            $queries = array_slice($queries, 0, (int) config('opportunity.live_discovery_max_queries', 4));

            if (!empty($queries)) {
                if (config('opportunity.sync_user_discovery', true)) {
                    // Run the user-triggered discovery synchronously so results can
                    // be returned without waiting for a background queue worker.
                    $this->runDiscoverySynchronously($queries, (int) config('opportunity.live_discovery_per_query', 2));
                } else {
                    RunDiscoveryJob::dispatch($queries, (int) config('opportunity.live_discovery_per_query', 2))
                        ->onQueue('discovery');
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Web discovery dispatch failed: ' . $e->getMessage());
        }
    }

    /**
     * Execute the discovery fetch + extraction inline (synchronous) so a search
     * can surface newly discovered opportunities without a queue worker running.
     */
    protected function runDiscoverySynchronously(array $queries, int $perQuery): void
    {
        foreach ($queries as $entry) {
            $query = $entry['query'] ?? null;
            if (!$query) {
                continue;
            }
            try {
                $this->fetchOpportunityService->fetchForQuery($query, $perQuery, true, $entry);
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Synchronous discovery query failed', [
                    'query' => $query,
                    'error' => $e->getMessage(),
                ]);
            }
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
        if (str_contains($p, 'training') || str_contains($p, 'train')) {
            return 'Training';
        }
        if (str_contains($p, 'competition') || str_contains($p, 'contest') || str_contains($p, 'hackathon')) {
            return 'Competition';
        }

        return null;
    }

    /**
     * Build a semantic query from the resolved filters when a user browses via
     * the hover/nav menus (category + type, no typed text). The constructed
     * text (e.g. "Scholarship PhD international") is embedded once and cached,
     * so browse pages are ranked by semantic similarity too.
     */
    private function buildBrowseSemanticQuery(array $filters): string
    {
        $parts = [];

        foreach (['category', 'degree', 'funding', 'study_field', 'location_type', 'organization', 'city'] as $key) {
            if (!empty($filters[$key])) {
                $parts[] = (string) $filters[$key];
            }
        }

        if (!empty($filters['country_scope'])) {
            $scope = strtolower((string) $filters['country_scope']);
            if ($scope === 'international') {
                $parts[] = 'international abroad';
            } elseif ($scope === 'ethiopia') {
                $parts[] = 'in Ethiopia';
            } else {
                $parts[] = (string) $filters['country_scope'];
            }
        }

        return trim(implode(' ', $parts));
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
            $segments[] = 'scholarship internship job training competition opportunities';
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
        $scopeLower = strtolower($countryScope);

        if (in_array($scopeLower, ['europe', 'eu', 'european'], true)) {
            $europeanCountries = ['Germany', 'United Kingdom', 'Netherlands', 'France', 'Switzerland', 'Sweden', 'Spain', 'Italy', 'Poland', 'Ireland', 'Belgium', 'Austria', 'Norway', 'Finland', 'Denmark', 'Czech Republic', 'Portugal', 'Hungary', 'Greece', 'Romania'];
            $query->where(function (Builder $q) use ($europeanCountries) {
                $q->whereHas('country', function (Builder $c) use ($europeanCountries) {
                    $c->whereIn('name', $europeanCountries)
                        ->orWhere('name', 'ILIKE', '%Europe%');
                })
                ->orWhere('title', 'ILIKE', '%Europe%')
                ->orWhere('description', 'ILIKE', '%Europe%');
            });
            return;
        }

        if ($scopeLower === 'international') {
            $query->where(function (Builder $q) {
                $q->whereHas('country', function (Builder $c) {
                    $c->where('name', '!=', 'Ethiopia');
                })->orWhereNull('country_id');
            });
            return;
        }

        if ($scopeLower === 'worldwide') {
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
