<?php

namespace App\Services;

use App\Models\Opportunity;

class DuplicateService
{
    /**
     * Find an existing opportunity that represents the same listing.
     */
    public function findDuplicate(array $data): ?Opportunity
    {
        $candidates = [];
        $sourceUrl = $this->normalizeUrl($data['source_url'] ?? null);
        $canonicalUrl = $this->normalizeUrl($data['canonical_url'] ?? $data['official_url'] ?? null);
        $applicationUrl = $this->normalizeUrl($data['application_url'] ?? null);
        $organizationId = $data['organization_id'] ?? null;
        $normalizedTitle = $this->normalizeTitle($data['title'] ?? null);
        $deadline = $data['deadline'] ?? null;

        if ($sourceUrl) {
            $candidates[] = ['source_url' => $sourceUrl];
        }
        if ($canonicalUrl) {
            $candidates[] = ['canonical_url' => $canonicalUrl];
        }
        if ($applicationUrl) {
            $candidates[] = ['apply_url' => $applicationUrl];
        }

        foreach ($candidates as $criteria) {
            $existing = Opportunity::where($criteria)->first();
            if ($existing) {
                return $existing;
            }
        }

        // Same organization + same title (+ same deadline when available) is a strong duplicate signal
        if ($organizationId && $normalizedTitle) {
            $query = Opportunity::where('organization_id', $organizationId)
                ->where('normalized_title', $normalizedTitle);

            if ($deadline) {
                $query->whereDate('deadline', $deadline);
            }

            $existing = $query->first();
            if ($existing) {
                return $existing;
            }
        }

        return null;
    }

    public function normalizeTitle(?string $title): ?string
    {
        if (!$title) {
            return null;
        }

        $text = strtolower($title);
        $text = preg_replace('/[^a-z0-9 ]+/', ' ', $text);
        $text = preg_replace('/\s+/', ' ', $text);
        $text = trim($text);

        return $text !== '' ? $text : null;
    }

    public function normalizeUrl(?string $url): ?string
    {
        if (!$url || !filter_var($url, FILTER_VALIDATE_URL)) {
            return null;
        }

        // Strip fragments, lowercase host, keep path/query stable.
        $parts = parse_url($url);
        $normalized = (strtolower($parts['scheme']) ?? 'https') . '://'
            . strtolower($parts['host'] ?? '')
            . ($parts['path'] ?? '')
            . (isset($parts['query']) ? '?' . $parts['query'] : '');

        return rtrim($normalized, '/');
    }
}
