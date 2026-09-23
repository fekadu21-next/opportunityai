<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WebPageFetcher
{
    protected string $userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

    /**
     * Fetch a webpage and return cleaned text content.
     *
     * Failures are returned as arrays so a single bad URL never aborts the
     * discovery run. Robots.txt is respected before any request is made, and a
     * per-domain crawl delay prevents aggressive scraping.
     *
     * @return array{success:bool, url:string, final_url:string, content:?string, html:?string, status:?int, error:?string}
     */
    public function fetch(string $url): array
    {
        $url = trim($url);

        if (!$this->isValidUrl($url)) {
            return $this->failure($url, 'invalid_url');
        }

        if (!$this->isFetchable($url)) {
            return $this->failure($url, 'unfetchable_url');
        }

        $host = strtolower((string) parse_url($url, PHP_URL_HOST));

        // Respect the site's robots policy before requesting anything.
        if (!$this->isAllowedByRobots($url)) {
            Log::info('WebPageFetcher: blocked by robots.txt', ['url' => $url, 'host' => $host]);
            return $this->failure($url, 'blocked_by_robots');
        }

        $delay = max(
            (int) config('opportunity.crawl_delay_seconds', 2),
            $this->robotsCrawlDelay($host)
        );

        if (!$this->acquireDomainSlot($host, $delay)) {
            return $this->failure($url, 'rate_limited');
        }

        try {
            $response = Http::connectTimeout(config('opportunity.fetch_connect_timeout', 10))
                ->timeout(config('opportunity.fetch_timeout', 25))
                ->withHeaders([
                    'User-Agent' => $this->userAgent,
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                    'Accept-Language' => 'en-US,en;q=0.9',
                    'Connection' => 'keep-alive',
                    'Upgrade-Insecure-Requests' => '1',
                ])
                ->withOptions([
                    'allow_redirects' => ['max' => 5, 'strict' => false],
                    'verify' => true,
                ])
                ->get($url);

            if ($response->failed()) {
                Log::warning('WebPageFetcher: HTTP failure', [
                    'url' => $url,
                    'status' => $response->status(),
                ]);
                return $this->failure($url, 'http_' . $response->status(), $response->status());
            }

            if ($response->status() === 204 || empty(trim($response->body()))) {
                return $this->failure($url, 'empty_body', $response->status());
            }

            $finalUrl = $response->effectiveUri() ? (string) $response->effectiveUri() : $url;
            $html = $response->body();

            return [
                'success' => true,
                'url' => $url,
                'final_url' => $finalUrl,
                'content' => $this->htmlToText($html),
                'html' => $html,
                'status' => $response->status(),
                'error' => null,
            ];
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            Log::warning('WebPageFetcher: connection/timeout', ['url' => $url, 'error' => $e->getMessage()]);
            return $this->failure($url, 'timeout_or_connection');
        } catch (\Exception $e) {
            Log::warning('WebPageFetcher: exception', ['url' => $url, 'error' => $e->getMessage()]);
            return $this->failure($url, 'fetch_exception');
        }
    }

    public function isValidUrl(string $url): bool
    {
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }

        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https'], true);
    }

    protected function isFetchable(string $url): bool
    {
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));

        $blockedHosts = [
            'facebook.com', 'instagram.com', 'twitter.com', 'x.com', 'tiktok.com',
            'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'lnkd.in',
        ];

        foreach ($blockedHosts as $blocked) {
            if ($host === $blocked || str_ends_with($host, '.' . $blocked)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Simple per-domain throttle using the cache store so we never crawl a
     * single domain more often than the effective delay (config or robots).
     */
    protected function acquireDomainSlot(string $host, int $delay): bool
    {
        if ($delay <= 0) {
            return true;
        }

        $key = 'crawl_slot_' . md5($host);

        $now = now();
        $previous = Cache::get($key);
        if ($previous) {
            $elapsed = $now->diffInSeconds($previous, true);
            if ($elapsed < $delay) {
                return false;
            }
        }
        Cache::put($key, $now, now()->addMinutes(60));
        return true;
    }

    /**
     * Check the cached robots.txt rules for a host and decide whether the given
     * URL may be fetched. Missing robots (404) or transient retrieval failures
     * do not block crawling; explicit 5xx responses assume disallow (RFC 9309).
     */
    protected function isAllowedByRobots(string $url): bool
    {
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        $rules = $this->robotsRulesFor($host);

        if (!empty($rules['allow_all'])) {
            return true;
        }

        $path = '/' . ltrim((string) parse_url($url, PHP_URL_PATH), '/');
        $query = parse_url($url, PHP_URL_QUERY);
        if ($query !== null && $query !== '') {
            $path .= '?' . $query;
        }

        $bestPattern = null;
        $bestType = null;
        foreach (($rules['disallow'] ?? []) as $pattern) {
            $pattern = (string) $pattern;
            if ($this->robotsPatternMatches($path, $pattern)) {
                if ($bestPattern === null || strlen($pattern) > strlen($bestPattern)) {
                    $bestPattern = $pattern;
                    $bestType = 'disallow';
                }
            }
        }
        foreach (($rules['allow'] ?? []) as $pattern) {
            $pattern = (string) $pattern;
            if ($this->robotsPatternMatches($path, $pattern)) {
                if ($bestPattern === null || strlen($pattern) > strlen($bestPattern)) {
                    $bestPattern = $pattern;
                    $bestType = 'allow';
                }
            }
        }

        return $bestType !== 'disallow';
    }

    protected function robotsCrawlDelay(string $host): int
    {
        return (int) ($this->robotsRulesFor($host)['delay'] ?? 0);
    }

    /**
     * Fetch + cache robots.txt rules for a host (24h by default). Returns:
     * ['allow' => [], 'disallow' => [], 'delay' => int, 'allow_all' => bool]
     */
    protected function robotsRulesFor(string $host): array
    {
        if (!config('opportunity.respect_robots', true)) {
            return ['allow' => [], 'disallow' => [], 'delay' => 0, 'allow_all' => true];
        }

        $cacheHours = (int) config('opportunity.robots_cache_hours', 24);
        $key = 'robots_' . md5($host);

        if ($cacheHours > 0 && Cache::has($key)) {
            return (array) Cache::get($key);
        }

        $rules = ['allow' => [], 'disallow' => [], 'delay' => 0, 'allow_all' => false];

        try {
            $response = Http::connectTimeout(5)
                ->timeout(10)
                ->withHeaders(['User-Agent' => $this->userAgent])
                ->get('https://' . $host . '/robots.txt');

            if ($response->successful()) {
                $rules = $this->parseRobotsTxt($response->body());
            } elseif ($response->status() === 429 || $response->status() >= 500) {
                // Conservative per RFC 9309: assume nothing may be crawled.
                $rules['disallow'][] = '/';
                Log::warning('WebPageFetcher: robots.txt error, assuming disallow', [
                    'host' => $host,
                    'status' => $response->status(),
                ]);
            } else {
                // 4xx (e.g. 404) means no robots policy is in effect.
                $rules['allow_all'] = true;
            }
        } catch (\Exception $e) {
            // Transient network failure: don't permanently block the host.
            Log::warning('WebPageFetcher: robots.txt fetch failed, allowing', [
                'host' => $host,
                'error' => $e->getMessage(),
            ]);
            $rules['allow_all'] = true;
        }

        if ($cacheHours > 0) {
            Cache::put($key, $rules, now()->addHours($cacheHours));
        }

        return $rules;
    }

    /**
     * Minimal robots.txt parser honoring "*" groups and our own User-Agent.
     */
    protected function parseRobotsTxt(string $body): array
    {
        $rules = ['allow' => [], 'disallow' => [], 'delay' => 0, 'allow_all' => false];
        $groupActive = false;

        foreach (preg_split('/\r\n|\r|\n/', $body) ?: [] as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }

            $hash = strpos($line, '#');
            if ($hash !== false) {
                $line = trim(substr($line, 0, $hash));
            }
            if ($line === '') {
                continue;
            }

            $colon = strpos($line, ':');
            if ($colon === false) {
                continue;
            }

            $key = strtolower(trim(substr($line, 0, $colon)));
            $value = trim(substr($line, $colon + 1));

            if ($key === 'user-agent') {
                $value = strtolower($value);
                $groupActive = $value === '*'
                    || ($value !== '' && str_contains(strtolower($this->userAgent), $value));
                continue;
            }

            if (!$groupActive) {
                continue;
            }

            if ($key === 'disallow') {
                if ($value === '') {
                    $rules['allow_all'] = true;
                } else {
                    $rules['disallow'][] = $value;
                }
            } elseif ($key === 'allow') {
                if ($value !== '') {
                    $rules['allow'][] = $value;
                }
            } elseif ($key === 'crawl-delay' && is_numeric($value)) {
                $rules['delay'] = max($rules['delay'], (int) round((float) $value));
            }
        }

        return $rules;
    }

    /**
     * Match a URL path against a robots pattern ("*" = any sequence,
     * trailing "$" = end of path anchor). Longest match wins at the caller.
     */
    protected function robotsPatternMatches(string $path, string $pattern): bool
    {
        $regex = '';
        $len = strlen($pattern);
        for ($i = 0; $i < $len; $i++) {
            $ch = $pattern[$i];
            if ($ch === '*') {
                $regex .= '.*';
            } elseif ($ch === '$' && $i === $len - 1) {
                $regex .= '$';
            } else {
                $regex .= preg_quote($ch, '#');
            }
        }

        return (bool) preg_match('#^' . $regex . '#', $path);
    }

    /**
     * Strip markup and return a bounded amount of readable text.
     */
    protected function htmlToText(string $html): string
    {
        $html = preg_replace('/<script\b[^>]*>.*?<\/script>/is', ' ', $html);
        $html = preg_replace('/<style\b[^>]*>.*?<\/style>/is', ' ', $html);
        $html = preg_replace('/<noscript\b[^>]*>.*?<\/noscript>/is', ' ', $html);
        $html = preg_replace('/<!--.*?-->/is', ' ', $html);

        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = preg_replace('/\s+/u', ' ', $text);
        $text = trim($text);

        return mb_substr($text, 0, 12000);
    }

    protected function failure(string $url, string $error, ?int $status = null): array
    {
        return [
            'success' => false,
            'url' => $url,
            'final_url' => $url,
            'content' => null,
            'html' => null,
            'status' => $status,
            'error' => $error,
        ];
    }
}
