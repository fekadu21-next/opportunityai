<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SerpService
{
    public function search(string $query): array
    {
        try {
            $response = Http::timeout(10) // wait max 10 seconds
                ->retry(2, 200) // retry 2 times if failed
                ->get('https://serpapi.com/search', [
                    'engine'   => 'google',
                    'q'        => $query,
                    'api_key'  => config('services.serpapi.key'),
                ]);

            // If request failed
            if ($response->failed()) {
                Log::error('SerpAPI request failed', [
                    'query' => $query,
                    'response' => $response->body()
                ]);
                return [];
            }

            $data = $response->json();

            // Return only organic results safely
            return $data['organic_results'] ?? [];

        } catch (\Exception $e) {
            // Catch unexpected errors
            Log::error('SerpService Exception', [
                'message' => $e->getMessage(),
                'query' => $query
            ]);

            return [];
        }
    }
}