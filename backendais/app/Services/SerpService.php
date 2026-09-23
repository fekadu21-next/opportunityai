<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SerpService
{
    public function search(string $query): array
    {
        $apiKey = config('services.serpapi.key');
        if (!empty($apiKey)) {
            try {
                $response = Http::timeout(12)
                    ->retry(2, 200)
                    ->get('https://serpapi.com/search', [
                        'engine'   => 'google',
                        'q'        => $query,
                        'api_key'  => $apiKey,
                    ]);

                if ($response->successful()) {
                    $data = $response->json();
                    $organic = $data['organic_results'] ?? [];
                    if (!empty($organic)) {
                        return $organic;
                    }
                }
            } catch (\Exception $e) {
                Log::warning('SerpAPI request failed, trying fallback', [
                    'query' => $query,
                    'error' => $e->getMessage()
                ]);
            }
        }

        // Fallback: If SerpAPI key is missing or fails, use web search fallback
        return $this->fallbackWebSearch($query);
    }

    /**
     * Fallback web search using DuckDuckGo HTML endpoint when SerpAPI key is not configured or fails.
     */
    protected function fallbackWebSearch(string $query): array
    {
        try {
            $response = Http::timeout(10)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language' => 'en-US,en;q=0.9',
                ])
                ->asForm()
                ->post('https://html.duckduckgo.com/html/', [
                    'q' => $query,
                ]);

            if ($response->failed()) {
                return [];
            }

            $html = $response->body();
            $results = [];

            // Match DuckDuckGo redirect URLs: //duckduckgo.com/l/?uddg=https%3A%2F%2F...
            preg_match_all('/uddg=([^&"\']+)/i', $html, $matches);
            if (!empty($matches[1])) {
                foreach ($matches[1] as $rawUrl) {
                    $decodedUrl = urldecode($rawUrl);
                    if (filter_var($decodedUrl, FILTER_VALIDATE_URL)) {
                        $host = strtolower((string) parse_url($decodedUrl, PHP_URL_HOST));
                        if ($host !== '' && !str_contains($host, 'duckduckgo.com')) {
                            $results[] = [
                                'title' => $query,
                                'link' => $decodedUrl,
                                'snippet' => null,
                            ];
                        }
                    }
                }
            }

            // Deduplicate by link URL
            $unique = [];
            $seen = [];
            foreach ($results as $item) {
                if (!isset($seen[$item['link']])) {
                    $seen[$item['link']] = true;
                    $unique[] = $item;
                }
            }

            return array_slice($unique, 0, 10);
        } catch (\Exception $e) {
            Log::error('Fallback web search error', [
                'query' => $query,
                'error' => $e->getMessage(),
            ]);
            return [];
        }
    }
}