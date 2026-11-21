<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class ApplicationVerifier
{
    public function __construct(private WebPageFetcher $webPageFetcher)
    {
    }

    /**
     * Verify an application URL.
     *
     * @return array{
     *   application_url: ?string,
     *   application_url_verified: bool,
     *   application_domain: ?string,
     *   application_verification_reason: string,
     *   checked_at: string
     * }
     */
    public function verify(?string $applicationUrl, ?string $sourceUrl, ?string $officialDomain): array
    {
        $checkedAt = now();
        $candidate = $this->pickApplicationUrl($applicationUrl, $sourceUrl);

        if (!$candidate || !$this->isUsableUrl($candidate)) {
            return [
                'application_url' => $candidate,
                'application_url_verified' => false,
                'application_domain' => $candidate ? $this->domainOf($candidate) : null,
                'application_verification_reason' => 'No valid application URL was found.',
                'checked_at' => $checkedAt,
            ];
        }

        // Accessibility check (best effort, guarded by config)
        $reachable = false;
        $fetchNote = '';
        if (config('opportunity.verify_application_urls', true)) {
            if ($candidate === $sourceUrl) {
                // If application URL is the same as source URL, avoid redundant fetch
                $reachable = true;
            } else {
                $result = $this->webPageFetcher->fetch($candidate);
                if ($result['success']) {
                    $reachable = true;
                    // Record the final URL after redirects when it is valid and more specific.
                    $resolved = $result['final_url'] ?? $candidate;
                    if ($resolved !== $candidate && $this->isUsableUrl($resolved)) {
                        $fetchNote = ' redirected to ' . $resolved;
                        $candidate = $resolved;
                    }
                } else {
                    $fetchNote = ' unreachable (' . ($result['error'] ?? 'unknown') . ')';
                }
            }
        }

        // Heuristics are evaluated against the final destination.
        $looksLikeApplication = $this->looksLikeApplicationPage($candidate);
        $destinationDomain = $this->domainOf($candidate);

        $verified = $reachable && $looksLikeApplication;
        $reasons = [];

        if (!$reachable) {
            $reasons[] = 'Application URL could not be reached.' . $fetchNote;
        }
        if (!$looksLikeApplication) {
            $reasons[] = 'Destination does not look like an application page.';
        }

        if ($reachable) {
            if ($officialDomain && $destinationDomain) {
                if ($this->sameDomain($destinationDomain, $officialDomain)) {
                    $reasons[] = 'Application domain matches the official organization domain (' . $destinationDomain . ').';
                } else {
                    $reasons[] = 'Application domain (' . $destinationDomain . ') differs from official domain (' . $officialDomain . '); treat as external application portal.';
                    $verified = false;
                }
            } else {
                $reasons[] = 'Application URL is reachable but the official domain is unknown; cannot confirm same-domain hosting.';
            }
        }

        if (!$verified) {
            Log::info('Application URL not fully verified', [
                'url' => $candidate,
                'reasons' => $reasons,
            ]);
        }

        return [
            'application_url' => $candidate,
            'application_url_verified' => $verified,
            'application_domain' => $destinationDomain,
            'application_verification_reason' => implode(' ', $reasons) ?: 'Application URL looks valid and reachable.',
            'checked_at' => $checkedAt,
        ];
    }

    /**
     * Prefer the AI-extracted application URL; fall back to the source URL only
     * when it itself looks like an application page.
     */
    protected function pickApplicationUrl(?string $applicationUrl, ?string $sourceUrl): ?string
    {
        if ($applicationUrl && $this->isUsableUrl($applicationUrl)) {
            return $applicationUrl;
        }

        if ($sourceUrl && $this->isUsableUrl($sourceUrl) && $this->looksLikeApplicationPage($sourceUrl)) {
            return $sourceUrl;
        }

        return $applicationUrl ?: $sourceUrl;
    }

    public function isUsableUrl(?string $url): bool
    {
        if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }
        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https'], true);
    }

    public function looksLikeApplicationPage(string $url): bool
    {
        $path = strtolower((string) parse_url($url, PHP_URL_PATH));
        $query = strtolower((string) parse_url($url, PHP_URL_QUERY));

        $patterns = [
            'apply', 'application', 'applynow', 'apply-now', 'apply_now',
            'admissions/apply', 'portal', 'register', 'signup', 'sign-up',
            'submit-application', 'start-application', 'howtoapply', 'how-to-apply',
        ];

        foreach ($patterns as $pattern) {
            if (str_contains($path, $pattern) || str_contains($query, $pattern)) {
                return true;
            }
        }

        return false;
    }

    protected function domainOf(?string $url): ?string
    {
        if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
            return null;
        }
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        return str_replace('www.', '', $host);
    }

    protected function sameDomain(string $a, string $b): bool
    {
        $a = trim($a, '.');
        $b = trim($b, '.');
        return $a === $b
            || str_ends_with($a, '.' . $b)
            || str_ends_with($b, '.' . $a);
    }
}
