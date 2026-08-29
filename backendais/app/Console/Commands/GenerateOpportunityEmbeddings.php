<?php

namespace App\Console\Commands;

use App\Jobs\GenerateOpportunityEmbedding;
use App\Models\Opportunity;
use App\Services\EmbeddingService;
use App\Services\OpportunityEmbeddingTextBuilder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class GenerateOpportunityEmbeddings extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'opportunities:generate-embeddings 
                            {--batch=50 : Number of records to process per batch}
                            {--queue : Dispatch jobs to queue instead of processing synchronously}
                            {--force : Regenerate embeddings even if they already exist}
                            {--id= : Process specific opportunity ID}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate embeddings for opportunities without them';

    public function __construct(
        private EmbeddingService $embeddingService,
        private OpportunityEmbeddingTextBuilder $textBuilder
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        if (!$this->embeddingService->isAvailable()) {
            $this->error('Embedding service is not available. Please check GEMINI_API_KEY in .env');
            return self::FAILURE;
        }

        $batchSize = (int) $this->option('batch', 50);
        $useQueue = $this->option('queue', false);
        $forceRegenerate = $this->option('force', false);
        $specificId = $this->option('id');

        $this->info("Starting embedding generation...");
        $this->info("Batch size: {$batchSize}");
        $this->info("Queue mode: " . ($useQueue ? 'Yes' : 'No'));
        $this->info("Force regenerate: " . ($forceRegenerate ? 'Yes' : 'No'));

        // Build query for opportunities needing embeddings
        $query = Opportunity::where('status', 'active')
            ->where('verification_status', '!=', 'suspicious')
            ->where('ethiopian_eligibility', '!=', 'not_eligible');

        if ($specificId) {
            $query->where('id', $specificId);
        } else {
            if (!$forceRegenerate) {
                $model = $this->embeddingService->getModel();
                $version = $this->embeddingService->getVersion();
                $query->where(function ($q) use ($model, $version) {
                    $q->whereNull('embedding')
                        ->orWhereNull('embedding_model')
                        ->orWhere('embedding_model', '!=', $model)
                        ->orWhere('embedding_version', '!=', $version);
                });
            }
        }

        $total = $query->count();
        
        if ($total === 0) {
            $this->info('No opportunities found that need embeddings.');
            return self::SUCCESS;
        }

        $this->info("Found {$total} opportunities to process.");

        if ($useQueue) {
            return $this->processViaQueue($query, $total, $batchSize);
        } else {
            return $this->processSynchronously($query, $total, $batchSize);
        }
    }

    /**
     * Process opportunities by dispatching to queue
     */
    protected function processViaQueue($query, int $total, int $batchSize): int
    {
        $this->info("Dispatching jobs to queue...");

        $processed = 0;
        $failed = 0;

        $query->chunkById($batchSize, function ($opportunities) use (&$processed, &$failed) {
            foreach ($opportunities as $opportunity) {
                try {
                    GenerateOpportunityEmbedding::dispatch($opportunity->id);
                    $processed++;
                    $this->line("Dispatched job for opportunity ID: {$opportunity->id}");
                } catch (\Exception $e) {
                    $failed++;
                    $this->error("Failed to dispatch job for opportunity ID: {$opportunity->id} - {$e->getMessage()}");
                }
            }
        });

        $this->info("Dispatched {$processed} jobs to queue.");
        if ($failed > 0) {
            $this->warn("Failed to dispatch {$failed} jobs.");
        }

        return self::SUCCESS;
    }

    /**
     * Process opportunities synchronously
     */
    protected function processSynchronously($query, int $total, int $batchSize): int
    {
        $this->info("Processing synchronously...");

        $processed = 0;
        $failed = 0;
        $skipped = 0;

        $progressBar = $this->output->createProgressBar($total);
        $progressBar->start();

        $query->chunkById($batchSize, function ($opportunities) use (&$processed, &$failed, &$skipped, $progressBar) {
            foreach ($opportunities as $opportunity) {
                try {
                    // Check if embedding already exists and is recent
                    if (!$this->option('force') && 
                        $opportunity->embedding && 
                        $opportunity->embedding_generated_at && 
                        $opportunity->embedding_generated_at->gt(now()->subDays(7))) {
                        $skipped++;
                        $progressBar->advance();
                        continue;
                    }

                    // Build semantic text
                    $semanticText = $this->textBuilder->buildFromOpportunity($opportunity);

                    if (empty(trim($semanticText))) {
                        $this->line("Empty semantic text for opportunity ID: {$opportunity->id}");
                        $skipped++;
                        $progressBar->advance();
                        continue;
                    }

                    // Generate embedding
                    $embedding = $this->embeddingService->generateEmbedding($semanticText);

                    if ($embedding === null) {
                        $this->line("Failed to generate embedding for opportunity ID: {$opportunity->id}");
                        $failed++;
                        $progressBar->advance();
                        continue;
                    }

                    // Update opportunity
                    $opportunity->embedding = $embedding;
                    $opportunity->embedding_model = $this->embeddingService->getModel();
                    $opportunity->embedding_version = $this->embeddingService->getVersion();
                    $opportunity->embedding_generated_at = now();
                    $opportunity->save();

                    $processed++;
                    $progressBar->advance();

                } catch (\Exception $e) {
                    $failed++;
                    Log::error('Embedding generation failed', [
                        'opportunity_id' => $opportunity->id,
                        'error' => $e->getMessage(),
                    ]);
                    $progressBar->advance();
                }
            }
        });

        $progressBar->finish();
        $this->newLine();

        $this->info("Embedding generation complete!");
        $this->info("Processed: {$processed}");
        $this->info("Failed: {$failed}");
        $this->info("Skipped: {$skipped}");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }
}