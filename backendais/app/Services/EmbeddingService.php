<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EmbeddingService
{
    public const TASK_DOCUMENT = 'RETRIEVAL_DOCUMENT';
    public const TASK_QUERY = 'RETRIEVAL_QUERY';

    public function generateEmbedding(string $text, string $taskType = self::TASK_DOCUMENT): ?array
    {
        if (trim($text) === '') {
            Log::warning('EmbeddingService: Empty text provided');
            return null;
        }

        $cacheKey = $this->cacheKey($text, $taskType);

        if (config('opportunity.embedding_cache_ttl') > 0) {
            $cached = Cache::get($cacheKey);
            if (is_array($cached)) {
                return $cached;
            }
        }

        try {
            $apiKey = config('services.gemini.key');
            $model = $this->getModel();

            if (empty($apiKey)) {
                Log::error('EmbeddingService: Gemini API key not configured');
                return null;
            }

            $payload = [
                'content' => [
                    'parts' => [
                        ['text' => $text],
                    ],
                ],
                'taskType' => $taskType,
                'outputDimensionality' => $this->getDimension(),
            ];

            $response = Http::timeout(30)
                ->retry(2, 1000)
                ->post($this->endpoint($model, $apiKey), $payload);

            if ($response->failed()) {
                Log::error('EmbeddingService: Gemini API request failed', [
                    'status' => $response->status(),
                    'body' => substr($response->body(), 0, 300),
                    'model' => $model,
                ]);
                return null;
            }

            $embedding = $response->json('embedding.values');

            if (!is_array($embedding) || $embedding === []) {
                Log::error('EmbeddingService: No embedding in Gemini response');
                return null;
            }

            $expected = $this->getDimension();
            if (count($embedding) !== $expected) {
                Log::error('EmbeddingService: Dimension mismatch', [
                    'expected' => $expected,
                    'received' => count($embedding),
                    'model' => $model,
                ]);
                return null;
            }

            $embedding = array_values(array_map('floatval', $embedding));

            if (config('opportunity.embedding_cache_ttl') > 0) {
                Cache::put($cacheKey, $embedding, (int) config('opportunity.embedding_cache_ttl'));
            }

            return $embedding;
        } catch (\Throwable $e) {
            Log::error('EmbeddingService: Exception occurred', [
                'message' => $e->getMessage(),
            ]);
            return null;
        }
    }

    public function generateEmbeddings(array $texts, string $taskType = self::TASK_DOCUMENT): array
    {
        $results = [];
        $batchSize = max(1, (int) config('opportunity.embedding_batch_size', 10));

        foreach (array_chunk($texts, $batchSize) as $batch) {
            foreach ($batch as $text) {
                $results[] = $this->generateEmbedding((string) $text, $taskType);
            }
        }

        return $results;
    }

    public function isAvailable(): bool
    {
        return !empty(config('services.gemini.key'));
    }

    public function getDimension(): int
    {
        return max(1, (int) config('services.gemini.embedding_dimensions', 768));
    }

    public function getModel(): string
    {
        return (string) config('services.gemini.embedding_model', 'gemini-embedding-001');
    }

    public function getVersion(): string
    {
        return (string) config('services.gemini.embedding_version', '1.0');
    }

    public function toSqlLiteral(array $embedding): string
    {
        return '[' . implode(',', array_map(static fn ($value) => sprintf('%.8F', (float) $value), $embedding)) . ']';
    }

    protected function endpoint(string $model, string $apiKey): string
    {
        $model = ltrim($model, '/');
        if (!str_starts_with($model, 'models/')) {
            $model = 'models/' . $model;
        }

        return 'https://generativelanguage.googleapis.com/v1beta/' . $model . ':embedContent?key=' . urlencode($apiKey);
    }

    protected function cacheKey(string $text, string $taskType): string
    {
        return 'embedding:' . md5($this->getModel() . '|' . $this->getDimension() . '|' . $taskType . '|' . $text);
    }
}
