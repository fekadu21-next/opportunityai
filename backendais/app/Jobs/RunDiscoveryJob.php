<?php

namespace App\Jobs;

use App\Services\FetchOpportunityService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class RunDiscoveryJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public array $queries;
    public int $perQuery;
    public int $tries = 1;

    /**
     * @param array<int, array{query:string, strategy:string, category:?string, source_id:?int, source_name:?string}> $queries
     */
    public function __construct(array $queries, int $perQuery = 4)
    {
        $this->queries = $queries;
        $this->perQuery = $perQuery;
    }

    public function handle(FetchOpportunityService $fetchService): void
    {
        Log::info('RunDiscoveryJob started', ['queries' => count($this->queries)]);

        foreach ($this->queries as $entry) {
            $query = $entry['query'] ?? null;
            if (!$query) {
                continue;
            }
            try {
                $fetchService->fetchForQuery($query, $this->perQuery, false, $entry);
            } catch (\Exception $e) {
                Log::error('RunDiscoveryJob query failed', [
                    'query' => $query,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        Log::info('RunDiscoveryJob finished', ['queries' => count($this->queries)]);
    }
}
