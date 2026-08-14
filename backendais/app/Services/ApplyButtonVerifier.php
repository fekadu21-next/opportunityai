<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ApplyButtonVerifier
{
    /**
     * Verify if the URL has a working apply button/application form
     */
    public function verifyApplyButton(string $url): bool
    {
        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                ])
                ->get($url);

            if ($response->failed()) {
                Log::warning('Apply button verification failed - request failed', ['url' => $url, 'status' => $response->status()]);
                return false;
            }

            $html = $response->body();
            
            // Check for common apply button patterns
            $patterns = [
                // Button text patterns
                '/apply\s*now/i',
                '/submit\s*application/i',
                '/apply\s*here/i',
                '/start\s*application/i',
                
                // HTML button patterns
                '/<button[^>]*apply[^>]*>/i',
                '/<button[^>]*submit[^>]*>/i',
                '/<input[^>]*type\s*=\s*["\']submit["\'][^>]*>/i',
                
                // Link patterns
                '/<a[^>]*href="[^"]*apply[^"]*"[^>]*>/i',
                '/<a[^>]*href="[^"]*application[^"]*"[^>]*>/i',
                
                // Form patterns
                '/<form[^>]*action="[^"]*apply[^"]*"[^>]*>/i',
                '/<form[^>]*action="[^"]*application[^"]*"[^>]*>/i',
            ];

            foreach ($patterns as $pattern) {
                if (preg_match($pattern, $html)) {
                    Log::info('Apply button found', ['url' => $url, 'pattern' => $pattern]);
                    return true;
                }
            }

            // Check for common application form fields
            $formFields = [
                '/name\s*=?\s*["\']?text["\']?/i',
                '/email\s*=?\s*["\']?email["\']?/i',
                '/cv\s*=?\s*["\']?file["\']?/i',
                '/resume\s*=?\s*["\']?file["\']?/i',
            ];

            $formFieldCount = 0;
            foreach ($formFields as $pattern) {
                if (preg_match($pattern, $html)) {
                    $formFieldCount++;
                }
            }

            // If multiple form fields found, likely an application form
            if ($formFieldCount >= 2) {
                Log::info('Application form fields found', ['url' => $url, 'field_count' => $formFieldCount]);
                return true;
            }

            Log::info('No apply button found', ['url' => $url]);
            return false;

        } catch (\Exception $e) {
            Log::error('Apply button verification exception', [
                'url' => $url,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Verify if the URL is accessible and returns valid content
     */
    public function verifyUrlAccessibility(string $url): bool
    {
        try {
            $response = Http::timeout(10)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                ])
                ->get($url);

            return $response->successful() && !empty($response->body());
        } catch (\Exception $e) {
            Log::error('URL accessibility check failed', [
                'url' => $url,
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Extract the direct apply URL if possible
     */
    public function extractApplyUrl(string $url): ?string
    {
        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                ])
                ->get($url);

            if ($response->failed()) {
                return null;
            }

            $html = $response->body();

            // Try to find apply link href
            if (preg_match('/<a[^>]*href=["\']([^"\']*apply[^"\']*)["\'][^>]*>/i', $html, $matches)) {
                $applyUrl = $matches[1];
                // Convert relative URLs to absolute
                if (str_starts_with($applyUrl, '/')) {
                    $parsedUrl = parse_url($url);
                    $applyUrl = $parsedUrl['scheme'] . '://' . $parsedUrl['host'] . $applyUrl;
                } elseif (!str_starts_with($applyUrl, 'http')) {
                    $applyUrl = rtrim($url, '/') . '/' . ltrim($applyUrl, '/');
                }
                return $applyUrl;
            }

            return null;
        } catch (\Exception $e) {
            Log::error('Apply URL extraction failed', [
                'url' => $url,
                'error' => $e->getMessage()
            ]);
            return null;
        }
    }
}