<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    /**
     * Send a prompt to Gemini and return the parsed JSON/text response.
     */
    public function generate(string $prompt, int $maxOutputTokens = 2048): ?string
    {
        try {
            $response = Http::timeout(config('opportunity.gemini_timeout', 45))
                ->retry(
                    config('opportunity.gemini_retries', 2),
                    config('opportunity.gemini_retry_delay', 1000)
                )
                ->post(
                    'https://generativelanguage.googleapis.com/v1beta/models/'
                    . config('services.gemini.model', 'gemini-flash-lite-latest')
                    . ':generateContent?key=' . config('services.gemini.key'),
                    [
                        "contents" => [
                            [
                                "parts" => [
                                    ["text" => $prompt]
                                ]
                            ]
                        ],
                        "generationConfig" => [
                            "temperature" => 0.1,
                            "maxOutputTokens" => $maxOutputTokens,
                        ]
                    ]
                );

            if ($response->failed()) {
                Log::error('Gemini API request failed', [
                    'status' => $response->status(),
                    'body' => substr($response->body(), 0, 500),
                ]);
                return null;
            }

            $data = $response->json();
            return $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
        } catch (\Exception $e) {
            Log::error('Gemini API error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Parse a Gemini response into a PHP array, tolerating markdown fences.
     */
    public function parseJson(?string $text): ?array
    {
        if (empty($text)) {
            return null;
        }

        $text = trim($text);

        // Remove markdown code block fences if present
        $text = preg_replace('/^```(?:json)?\s*/i', '', $text);
        $text = preg_replace('/```\s*$/', '', $text);
        $text = trim($text);

        // Remove trailing commas which make JSON invalid
        $text = preg_replace('/,\s*([\]}])/m', '$1', $text);

        $decoded = json_decode($text, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::warning('Gemini JSON decode error', [
                'error' => json_last_error_msg(),
                'text' => substr($text, 0, 800),
            ]);
            return null;
        }

        return $decoded;
    }

    /**
     * Convenience: prompt Gemini and return a decoded JSON array.
     */
    public function generateJson(string $prompt, int $maxOutputTokens = 2048): ?array
    {
        return $this->parseJson($this->generate($prompt, $maxOutputTokens));
    }

    /**
     * @deprecated Replaced by structured extraction in OpportunityExtractionService.
     */
    public function extractOpportunity($content)
    {
        return null;
    }

    private function cleanJson($text)
    {
        return $this->parseJson($text);
    }
}
