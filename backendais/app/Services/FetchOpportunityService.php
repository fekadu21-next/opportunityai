<?php

namespace App\Services;

use App\Jobs\ExtractOpportunityJob;
use App\Models\ProcessedUrl;
use App\Models\SearchQuery;
use App\Models\SearchResult;
use App\Models\Opportunity;
use Illuminate\Support\Facades\Log;

class FetchOpportunityService
{
    public function __construct(
        protected SerpService $serpService,
        protected TrustedSourceService $trustedSourceService,
        protected SearchStrategyService $queryGenerator,
        protected DuplicateService $duplicateService,
    ) {
    }

    /**
     * Run the full automatic discovery sweep.
     */
    public function run(int $maxQueries = null, int $perQuery = null, bool $runSync = false): void
    {
        $maxQueries = $maxQueries ?? (int) config('opportunity.max_queries_per_run', 20);
        $perQuery = $perQuery ?? (int) config('opportunity.max_candidates_per_query', 8);

        $queries = $this->queryGenerator->generateSet([], $maxQueries);

        Log::info('Opportunity discovery run started', ['query_count' => count($queries)]);

        foreach ($queries as $entry) {
            try {
                $this->fetchForQuery($entry['query'], $perQuery, $runSync, $entry);
            } catch (\Exception $e) {
                Log::error('Discovery query failed', [
                    'query' => $entry['query'],
                    'error' => $e->getMessage(),
                ]);
            }
        }

        Log::info('Opportunity discovery run finished', ['query_count' => count($queries)]);
    }

    /**
     * Generate search queries for a specific user-driven search.
     */
    public function generateQueriesForSearch(string $keyword, string $category = null, array $filters = []): array
    {
        return $this->queryGenerator->generateSet(array_merge([
            'keywords' => $keyword,
            'category' => $category,
        ], $filters), (int) config('opportunity.max_queries_per_run', 20));
    }

    /**
     * Search one query, persist candidate URLs, and dispatch processing.
     *
     * Search API results are only candidate URLs: each one is normalized,
     * deduplicated, checked against recent processing history, and only then
     * queued for the extraction pipeline.
     */
    public function fetchForQuery(string $query, int $limit = 8, bool $runSync = false, array $meta = []): void
    {
        try {
            $searchQuery = SearchQuery::updateOrCreate(
                ['query' => $query],
                [
                    'category' => $meta['strategy'] ?? null,
                    'last_run' => now(),
                    'active' => true,
                ]
            );

            $results = $this->serpService->search($query);
            $results = array_slice($results, 0, $limit);

            Log::info('Search completed', [
                'query' => $query,
                'results' => count($results),
            ]);

            foreach ($results as $result) {
                $link = $result['link'] ?? null;
                $url = $this->duplicateService->normalizeUrl($link);
                if (!$url) {
                    continue;
                }

                if ($this->isBlockedDomain($url)) {
                    Log::info('Skipping candidate from bot-blocking domain', ['url' => $url]);
                    continue;
                }

                if ($this->alreadyProcessed($url)) {
                    continue;
                }

                $searchResult = SearchResult::firstOrCreate(
                    ['url' => $url],
                    [
                        'query_id' => $searchQuery->id,
                        'title' => $result['title'] ?? null,
                        'snippet' => $result['snippet'] ?? null,
                        'processed' => false,
                        'strategy' => $meta['strategy'] ?? 'web',
                        'source_id' => $meta['source_id'] ?? null,
                    ]
                );

                if ($searchResult->processed && Opportunity::where('source_url', $searchResult->url)->exists()) {
                    continue;
                }

                if ($runSync) {
                    (new ExtractOpportunityJob($searchResult, true))
                        ->handle(app(OpportunityPipelineService::class));

                    // Respect the per-domain crawl delay between consecutive
                    // candidates so the same host's rate-limit slot refreshes and
                    // later posts from the same board are not rejected.
                    $delayMicros = (int) config('opportunity.crawl_delay_seconds', 2) * 1_000_000;
                    if ($delayMicros > 0) {
                        usleep($delayMicros);
                    }
                } else {
                    ExtractOpportunityJob::dispatch($searchResult, false);
                }
            }
        } catch (\Exception $e) {
            Log::error('Fetch failed for query', [
                'query' => $query,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Skip URLs that were successfully turned into an opportunity recently,
     * so repeat sweeps do not re-crawl the same pages. URLs that failed less
     * than failed_url_retry_hours ago are skipped too, so dead pages are not
     * hammered on every sweep.
     */
    protected function alreadyProcessed(string $url): bool
    {
        // If the URL generated an opportunity that is now expired, allow re-fetching
        $opp = Opportunity::where('source_url', $url)->first();
        if ($opp) {
            if ($opp->status === 'expired' || ($opp->deadline && $opp->deadline->lt(now()->startOfDay()))) {
                return false;
            }
            return true;
        }

        $ttl = now()->subDays(2);
        $failedRetry = now()->subMinutes(30);

        return ProcessedUrl::where('processed_at', '>=', $ttl)
            ->where(function ($q) use ($failedRetry) {
                $q->where('status', 'processed')
                    ->orWhere(function ($q2) use ($failedRetry) {
                        $q2->where('status', 'failed')
                            ->where('processed_at', '>=', $failedRetry);
                    });
            })
            ->where(function ($q) use ($url) {
                $q->where('url', $url)->orWhere('canonical_url', $url);
            })
            ->exists();
    }

    /**
     * True when a candidate URL belongs to a domain whose career site blocks
     * automated crawling (403 / robots.txt). These would otherwise consume the
     * whole candidate budget without ever yielding a readable opportunity page.
     */
    protected function isBlockedDomain(string $url): bool
    {
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        if ($host === '') {
            return false;
        }

        foreach ((array) config('opportunity.blocked_fetch_domains', []) as $blocked) {
            $blocked = strtolower(trim((string) $blocked));
            if ($blocked === '') {
                continue;
            }
            if ($host === $blocked || str_ends_with($host, '.' . $blocked)) {
                return true;
            }
        }

        return false;
    }
}
