<?php

namespace App\Jobs;

use App\Models\SearchResult;
use App\Models\AiProcessingLog;
use App\Services\OpportunityPipelineService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ExtractOpportunityJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $searchResult;
    protected $url;
    protected $title;
    protected $snippet;
    protected $strategy;
    public bool $runSync;

    public function __construct(SearchResult $searchResult, bool $runSync = false)
    {
        $this->searchResult = $searchResult;
        $this->url = $searchResult->url;
        $this->title = $searchResult->title ?? '';
        $this->snippet = $searchResult->snippet ?? '';
        $this->strategy = $searchResult->strategy ?? 'web';
        $this->runSync = $runSync;
    }

    public function handle(OpportunityPipelineService $pipeline)
    {
        $startTime = microtime(true);

        try {
            $result = $pipeline->processCandidate(
                $this->url,
                $this->title,
                $this->snippet,
                $this->strategy,
                $this->runSync
            );

            $this->searchResult->update(['processed' => true]);

            $this->logProcessing(
                in_array($result['status'], ['saved', 'updated_duplicate'], true) ? 'success' : 'failed',
                $result['opportunity']->trust_score ?? null,
                microtime(true) - $startTime,
                $result['reason'] ?? null
            );

            Log::info('Candidate processed', [
                'url' => $this->url,
                'status' => $result['status'],
                'reason' => $result['reason'] ?? null,
            ]);

            if (!$this->runSync) {
                // Respect AI/API rate limits between queued candidates.
                usleep(3000000);
            }
        } catch (\Exception $e) {
            Log::error('ExtractOpportunityJob failed', [
                'url' => $this->url,
                'error' => $e->getMessage(),
                'trace' => substr($e->getTraceAsString(), 0, 500),
            ]);
            $this->searchResult->update(['processed' => true]);
            $this->logProcessing('failed', null, microtime(true) - $startTime, $e->getMessage());
        }
    }

    private function logProcessing($status, $confidence, $time, $error)
    {
        try {
            AiProcessingLog::create([
                'search_result_id' => $this->searchResult->id,
                'processing_status' => $status,
                'confidence' => $confidence,
                'tokens_used' => null,
                'processing_time' => $time,
                'error_message' => $error,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to write AI processing log', ['error' => $e->getMessage()]);
        }
    }
}
