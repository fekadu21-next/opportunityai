<?php
namespace App\Services;
use App\Models\Opportunity;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class SemanticSearchService
{
    public function __construct(
        private EmbeddingService $embeddingService,
        private OpportunityEmbeddingTextBuilder $textBuilder,
        private CountryService $countryService,
    ) {
    }

    /**
     * @return array{success:bool, reason:?string, data:\Illuminate\Support\Collection}
     */
    public function search(string $query, array $filters = [], int $limit = 20, ?float $minSimilarity = null): array
    {
        if (!config('opportunity.semantic_search_enabled')) {
            return ['success' => false, 'reason' => 'semantic_search_disabled', 'data' => collect()];
        }

        if (!$this->embeddingService->isAvailable()) {
            Log::warning('SemanticSearchService: Embedding service not available');
            return ['success' => false, 'reason' => 'embedding_service_unavailable', 'data' => collect()];
        }

        $queryEmbedding = $this->getQueryEmbedding($query);

        if ($queryEmbedding === null) {
            Log::error('SemanticSearchService: Failed to generate query embedding');
            return ['success' => false, 'reason' => 'query_embedding_failed', 'data' => collect()];
        }

        $dbQuery = $this->buildFilteredQuery($filters);
        $results = $this->performVectorSearch($dbQuery, $queryEmbedding, $limit, $minSimilarity);

        if ($results === null) {
            return ['success' => false, 'reason' => 'vector_search_failed', 'data' => collect()];
        }

        return [
            'success' => true,
            'reason' => null,
            'data' => $results,
        ];
    }

    protected function getQueryEmbedding(string $query): ?array
    {
        $cacheKey = 'query_embedding:' . md5($this->embeddingService->getModel() . '|' . $query);
        $cacheTtl = (int) config('opportunity.query_embedding_cache_ttl', config('opportunity.embedding_cache_ttl', 3600));
        if ($cacheTtl > 0) {
            $cached = Cache::get($cacheKey);
            if (is_array($cached)) {
                return $cached;
            }
        }

        // Short-lived failure marker: while the embedding API is rate limited
        // (HTTP 429) or down, skip it for this query so requests fall back to
        // keyword search immediately instead of stalling on retries.
        $failureKey = $cacheKey . ':failed';
        $failureTtl = (int) config('opportunity.query_embedding_fail_ttl', 30);
        if ($failureTtl > 0 && Cache::get($failureKey) !== null) {
            return null;
        }

        $semanticText = $this->textBuilder->buildFromQuery($query);
        $embedding = $this->embeddingService->generateEmbedding($semanticText, EmbeddingService::TASK_QUERY);

        if ($embedding === null) {
            if ($failureTtl > 0) {
                Cache::put($failureKey, 1, $failureTtl);
            }
            return null;
        }

        if ($cacheTtl > 0) {
            Cache::put($cacheKey, $embedding, $cacheTtl);
        }
        Cache::forget($failureKey);

        return $embedding;
    }
    protected function buildFilteredQuery(array $filters, bool $activeOnly = true): Builder
    {
        $query = Opportunity::query()->with(['category', 'country', 'organization']);

        if ($activeOnly) {
            $query->where('status', 'active')
                ->where('verification_status', '!=', 'suspicious')
                ->where('ethiopian_eligibility', '!=', 'not_eligible')
                ->where(function (Builder $q) {
                    $q->whereNull('deadline_status')
                        ->orWhere('deadline_status', '!=', 'expired');
                })
                // Mirror the SQL keyword search: a row whose deadline has already
                // passed must never be ranked into a live listing, otherwise the
                // same opportunity reappears in one page and not the other.
                ->where(function (Builder $q) {
                    $q->whereNull('deadline')
                        ->orWhere('deadline', '>=', now()->toDateString());
                });
        }

        $query->whereNotNull('embedding');

        if (!empty($filters['category'])) {
            $category = $filters['category'];
            $query->whereHas('category', function (Builder $q) use ($category) {
                $q->where('name', $category)
                    ->orWhere('slug', strtolower(rtrim($category, 's')))
                    ->orWhereRaw('LOWER(name) = ?', [strtolower($category)]);
            });
        }

        if (!empty($filters['country_scope'])) {
            $this->applyCountryScope($query, $filters['country_scope']);
        }

        if (!empty($filters['city'])) {
            $city = $filters['city'];
            $like = '%' . $this->escapeLike($city) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('title', $this->likeOperator(), $like)
                    ->orWhere('description', $this->likeOperator(), $like)
                    ->orWhere('eligibility', $this->likeOperator(), $like);
            });
        }

        if (!empty($filters['organization'])) {
            $org = $filters['organization'];
            $query->whereHas('organization', function (Builder $q) use ($org) {
                $q->where('name', $this->likeOperator(), '%' . $this->escapeLike($org) . '%');
            });
        }

        if (!empty($filters['degree'])) {
            $degree = $filters['degree'];
            $like = '%' . $this->escapeLike($degree) . '%';
            $structuredOnly = ($filters['degree_source'] ?? null) === 'route';

            if ($structuredOnly) {
                $query->where(function (Builder $q) use ($like) {
                    $q->where('degree', $this->likeOperator(), $like)
                        ->orWhere('study_level', $this->likeOperator(), $like);
                });
            } else {
                $conflictingDegrees = match (strtolower($degree)) {
                    'master', 'masters' => ['Bachelor', 'Undergraduate'],
                    'bachelor', 'undergraduate' => ['Master', 'PhD', 'Doctorate'],
                    'phd', 'doctorate' => ['Bachelor', 'Undergraduate'],
                    default => [],
                };

                $query->where(function (Builder $q) use ($like) {
                    $q->where('degree', $this->likeOperator(), $like)
                        ->orWhere('study_level', $this->likeOperator(), $like)
                        ->orWhere('title', $this->likeOperator(), $like)
                        ->orWhere('description', $this->likeOperator(), $like)
                        ->orWhere(function (Builder $sub) {
                            $sub->whereNull('degree')->whereNull('study_level');
                        });
                });

                if (!empty($conflictingDegrees)) {
                    $query->where(function (Builder $q) use ($conflictingDegrees, $like) {
                        $q->whereNull('degree')
                            ->orWhere(function (Builder $sub) use ($conflictingDegrees, $like) {
                                $sub->whereNotIn('degree', $conflictingDegrees)
                                    ->orWhere('degree', $this->likeOperator(), $like);
                            });
                    });
                    $query->where(function (Builder $q) use ($conflictingDegrees, $like) {
                        $q->whereNull('study_level')
                            ->orWhere(function (Builder $sub) use ($conflictingDegrees, $like) {
                                $sub->whereNotIn('study_level', $conflictingDegrees)
                                    ->orWhere('study_level', $this->likeOperator(), $like);
                            });
                    });
                }
            }
        }

        if (!empty($filters['funding'])) {
            $funding = $filters['funding'];
            $like = '%' . $this->escapeLike($funding) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('funding', $this->likeOperator(), $like)
                    ->orWhere('benefits', $this->likeOperator(), $like);
            });
        }

        if (!empty($filters['study_field'])) {
            $field = $filters['study_field'];
            $like = '%' . $this->escapeLike($field) . '%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('study_field', $this->likeOperator(), $like)
                    ->orWhere('title', $this->likeOperator(), $like);
            });
        }

        if (!empty($filters['location_type'])) {
            $query->where('location_type', strtolower($filters['location_type']));
        }

        if (!empty($filters['deadline_before'])) {
            $query->whereDate('deadline', '<=', $filters['deadline_before']);
        }

        return $query;
    }

    /**
     * pgvector cosine distance (`<=>`) on PostgreSQL. SQLite test driver uses a
     * bounded in-memory calculation only when pgvector is unavailable.
     *
     * @return Collection<int, Opportunity>|null
     */
    protected function performVectorSearch(Builder $query, array $queryEmbedding, int $limit, ?float $minSimilarity = null): ?Collection
    {
        $minSimilarity ??= (float) config('opportunity.min_similarity_threshold', 0.7);
        $candidateLimit = max($limit, (int) config('opportunity.vector_candidate_limit', 50));

        try {
            if ($this->usesPgvector()) {
                $literal = $this->embeddingService->toSqlLiteral($queryEmbedding);

                return $query
                    ->select('opportunities.*')
                    ->selectRaw('(1 - (embedding <=> ?::vector)) as similarity_score', [$literal])
                    ->whereRaw('(1 - (embedding <=> ?::vector)) >= ?', [$literal, $minSimilarity])
                    ->orderByRaw('embedding <=> ?::vector', [$literal])
                    ->limit($candidateLimit)
                    ->get();
            }

            return $this->phpCosineSearch($query, $queryEmbedding, $limit, $minSimilarity, $candidateLimit);
        } catch (\Throwable $e) {
            Log::error('SemanticSearchService: Vector search failed', [
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Fallback used by SQLite tests. Never used as the production search path
     * when PostgreSQL + pgvector is available.
     */
    protected function phpCosineSearch(
        Builder $query,
        array $queryEmbedding,
        int $limit,
        float $minSimilarity,
        int $candidateLimit
    ): Collection {
        $opportunities = $query->limit($candidateLimit)->get();

        return $opportunities
            ->map(function (Opportunity $opportunity) use ($queryEmbedding, $minSimilarity) {
                $embedding = $opportunity->embedding;
                if (!is_array($embedding) || $embedding === []) {
                    return null;
                }

                $similarity = $this->cosineSimilarity($queryEmbedding, $embedding);
                if ($similarity < $minSimilarity) {
                    return null;
                }

                $opportunity->similarity_score = $similarity;
                return $opportunity;
            })
            ->filter()
            ->sortByDesc('similarity_score')
            ->take($limit)
            ->values();
    }

    public function findSimilar(Opportunity $opportunity, int $limit = 5, bool $activeOnly = true, ?float $minSimilarity = null): Collection
    {
        $embedding = $opportunity->embedding;
        if (!is_array($embedding) || $embedding === []) {
            return collect();
        }

        $minSimilarity ??= (float) config('opportunity.min_similarity_threshold', 0.7);
        $filters = [];
        $query = $this->buildFilteredQuery($filters, $activeOnly)
            ->where('id', '!=', $opportunity->id);

        try {
            if ($this->usesPgvector()) {
                $literal = $this->embeddingService->toSqlLiteral($embedding);

                return $query
                    ->select('opportunities.*')
                    ->selectRaw('(1 - (embedding <=> ?::vector)) as similarity_score', [$literal])
                    ->whereRaw('(1 - (embedding <=> ?::vector)) >= ?', [$literal, $minSimilarity])
                    ->orderByRaw('embedding <=> ?::vector', [$literal])
                    ->limit($limit)
                    ->get();
            }

            return $this->phpCosineSearch($query, $embedding, $limit, $minSimilarity, max($limit * 4, 20));
        } catch (\Throwable $e) {
            Log::error('SemanticSearchService: Similar opportunities search failed', [
                'opportunity_id' => $opportunity->id,
                'error' => $e->getMessage(),
            ]);
            return collect();
        }
    }

    public function usesPgvector(): bool
    {
        $connection = DB::connection();
        if ($connection->getDriverName() !== 'pgsql') {
            return false;
        }

        try {
            return Schema::hasColumn('opportunities', 'embedding');
        } catch (\Throwable $e) {
            return false;
        }
    }

    protected function applyCountryScope(Builder $query, string $countryScope): void
    {
        $scopeLower = strtolower($countryScope);

        if (in_array($scopeLower, ['europe', 'eu', 'european'], true)) {
            $europeanCountries = ['Germany', 'United Kingdom', 'Netherlands', 'France', 'Switzerland', 'Sweden', 'Spain', 'Italy', 'Poland', 'Ireland', 'Belgium', 'Austria', 'Norway', 'Finland', 'Denmark', 'Czech Republic', 'Portugal', 'Hungary', 'Greece', 'Romania'];
            $query->where(function (Builder $q) use ($europeanCountries) {
                $q->whereHas('country', function (Builder $c) use ($europeanCountries) {
                    $c->whereIn('name', $europeanCountries)
                        ->orWhere('name', $this->likeOperator(), '%Europe%');
                })
                    ->orWhere('title', $this->likeOperator(), '%Europe%')
                    ->orWhere('description', $this->likeOperator(), '%Europe%');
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

        $query->whereHas('country', function (Builder $c) use ($countryScope) {
            $c->where('name', $this->likeOperator(), '%' . $this->escapeLike($countryScope) . '%');
        });
    }

    protected function cosineSimilarity(array $vec1, array $vec2): float
    {
        if (count($vec1) !== count($vec2) || $vec1 === []) {
            return 0.0;
        }

        $dot = 0.0;
        $mag1 = 0.0;
        $mag2 = 0.0;

        foreach ($vec1 as $i => $value) {
            $a = (float) $value;
            $b = (float) $vec2[$i];
            $dot += $a * $b;
            $mag1 += $a * $a;
            $mag2 += $b * $b;
        }

        if ($mag1 == 0.0 || $mag2 == 0.0) {
            return 0.0;
        }

        return $dot / (sqrt($mag1) * sqrt($mag2));
    }

    protected function likeOperator(): string
    {
        return DB::connection()->getDriverName() === 'pgsql' ? 'ILIKE' : 'like';
    }

    protected function escapeLike(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    }
}
