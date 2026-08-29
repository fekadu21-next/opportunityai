<?php

namespace App\Jobs;

use App\Models\Opportunity;
use App\Services\DuplicateService;
use App\Services\EmbeddingService;
use App\Services\OpportunityEmbeddingTextBuilder;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class GenerateOpportunityEmbedding implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $timeout = 60;

    public function __construct(
        public int $opportunityId
    ) {
        $this->onQueue('embeddings');
    }

    public function handle(
        EmbeddingService $embeddingService,
        OpportunityEmbeddingTextBuilder $textBuilder,
        DuplicateService $duplicateService
    ): void {
        $opportunity = Opportunity::with(['organization', 'category', 'country'])->find($this->opportunityId);

        if (!$opportunity) {
            Log::warning('GenerateOpportunityEmbedding: Opportunity not found', [
                'id' => $this->opportunityId,
            ]);
            return;
        }

        if ($opportunity->status !== 'active' || $opportunity->verification_status === 'suspicious') {
            Log::info('GenerateOpportunityEmbedding: Skipping non-valid opportunity', [
                'id' => $this->opportunityId,
                'status' => $opportunity->status,
                'verification_status' => $opportunity->verification_status,
            ]);
            return;
        }

        $sameModel = $opportunity->embedding_model === $embeddingService->getModel()
            && $opportunity->embedding_version === $embeddingService->getVersion();

        if ($opportunity->hasEmbedding() && $sameModel && $opportunity->embedding_generated_at) {
            return;
        }

        $semanticText = $textBuilder->buildFromOpportunity($opportunity);

        if (trim($semanticText) === '') {
            Log::warning('GenerateOpportunityEmbedding: Empty semantic text', [
                'id' => $this->opportunityId,
            ]);
            return;
        }

        $embedding = $embeddingService->generateEmbedding($semanticText, EmbeddingService::TASK_DOCUMENT);

        if ($embedding === null) {
            Log::error('GenerateOpportunityEmbedding: Failed to generate embedding', [
                'id' => $this->opportunityId,
            ]);
            $this->release(60);
            return;
        }

        $opportunity->embedding = $embedding;
        $opportunity->embedding_model = $embeddingService->getModel();
        $opportunity->embedding_version = $embeddingService->getVersion();
        $opportunity->embedding_generated_at = now();
        $opportunity->save();

        $candidates = $duplicateService->findSemanticCandidates($opportunity);
        if ($candidates->isNotEmpty()) {
            Log::info('Possible semantic duplicate opportunities flagged (not deleted)', [
                'opportunity_id' => $opportunity->id,
                'candidate_ids' => $candidates->pluck('id')->all(),
            ]);
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('GenerateOpportunityEmbedding: Job failed', [
            'id' => $this->opportunityId,
            'error' => $exception->getMessage(),
        ]);
    }
}
