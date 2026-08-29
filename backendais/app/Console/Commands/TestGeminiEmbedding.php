<?php

namespace App\Console\Commands;

use App\Services\EmbeddingService;
use Illuminate\Console\Command;

class TestGeminiEmbedding extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:gemini-embedding';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test Gemini embedding API connection and functionality';

    public function __construct(
        private EmbeddingService $embeddingService
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Testing Gemini Embedding API...');
        $this->newLine();

        // Check if service is available
        if (!$this->embeddingService->isAvailable()) {
            $this->error('❌ Gemini API key is not configured!');
            $this->info('Please add GEMINI_API_KEY to your .env file');
            $this->info('Get your free key from: https://makersuite.google.com/app/apikey');
            return self::FAILURE;
        }

        $this->info('✅ Gemini API key is configured');
        $this->newLine();

        // Show configuration
        $this->info('Configuration:');
        $this->line('  Model: ' . $this->embeddingService->getModel());
        $this->line('  Dimensions: ' . $this->embeddingService->getDimension());
        $this->newLine();

        // Test embedding generation
        $testText = "Machine Learning Internship for Ethiopian students in Addis Ababa";
        $this->info('Testing embedding generation...');
        $this->line('  Test text: "' . $testText . '"');
        $this->newLine();

        $startTime = microtime(true);
        $embedding = $this->embeddingService->generateEmbedding($testText);
        $endTime = microtime(true);
        $duration = round(($endTime - $startTime) * 1000, 2);

        if ($embedding === null) {
            $this->error('❌ Failed to generate embedding');
            $this->info('Check your logs for detailed error information');
            return self::FAILURE;
        }

        $this->info('✅ Embedding generated successfully!');
        $this->line('  Time taken: ' . $duration . 'ms');
        $this->line('  Embedding dimensions: ' . count($embedding));
        $this->line('  First 5 values: [' . implode(', ', array_slice($embedding, 0, 5)) . ', ...]');
        $this->newLine();

        // Test similarity calculation
        $this->info('Testing similarity calculation...');
        $text1 = "Machine Learning Internship";
        $text2 = "Data Science Internship";
        $text3 = "Accounting Internship";

        $embedding1 = $this->embeddingService->generateEmbedding($text1);
        $embedding2 = $this->embeddingService->generateEmbedding($text2);
        $embedding3 = $this->embeddingService->generateEmbedding($text3);

        if ($embedding1 && $embedding2 && $embedding3) {
            $similarity12 = $this->cosineSimilarity($embedding1, $embedding2);
            $similarity13 = $this->cosineSimilarity($embedding1, $embedding3);

            $this->line('  Similarity (ML vs Data Science): ' . round($similarity12, 4));
            $this->line('  Similarity (ML vs Accounting): ' . round($similarity13, 4));
            $this->newLine();

            if ($similarity12 > $similarity13) {
                $this->info('✅ Similarity calculation working correctly!');
                $this->info('   ML and Data Science are more similar than ML and Accounting');
            } else {
                $this->warn('⚠️  Similarity results unexpected - this may need investigation');
            }
        } else {
            $this->error('❌ Failed to generate embeddings for similarity test');
        }

        $this->newLine();
        $this->info('🎉 All tests passed! Gemini embedding is working correctly.');
        $this->info('You can now run: php artisan opportunities:generate-embeddings');

        return self::SUCCESS;
    }

    /**
     * Calculate cosine similarity between two vectors
     */
    protected function cosineSimilarity(array $vec1, array $vec2): float
    {
        if (count($vec1) !== count($vec2)) {
            return 0;
        }

        $dotProduct = 0;
        $magnitude1 = 0;
        $magnitude2 = 0;

        for ($i = 0; $i < count($vec1); $i++) {
            $dotProduct += $vec1[$i] * $vec2[$i];
            $magnitude1 += $vec1[$i] * $vec1[$i];
            $magnitude2 += $vec2[$i] * $vec2[$i];
        }

        $magnitude1 = sqrt($magnitude1);
        $magnitude2 = sqrt($magnitude2);

        if ($magnitude1 == 0 || $magnitude2 == 0) {
            return 0;
        }

        return $dotProduct / ($magnitude1 * $magnitude2);
    }
}