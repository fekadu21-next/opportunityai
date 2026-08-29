<?php

namespace App\Services;

use App\Models\Opportunity;

class DuplicateService
{
    public function __construct(
        private SemanticSearchService $semanticSearchService,
    ) {
    }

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

    /**
     * Embedding similarity is only a candidate signal. Callers must not delete
     * records based on this list alone.
     *
     * @return \Illuminate\Support\Collection<int, Opportunity>
     */
    public function findSemanticCandidates(Opportunity $opportunity, int $limit = 5): \Illuminate\Support\Collection
    {
        if (!$opportunity->hasEmbedding()) {
            return collect();
        }

        $threshold = (float) config('opportunity.duplicate_similarity_threshold', 0.92);
        $similar = $this->semanticSearchService->findSimilar($opportunity, $limit, false, $threshold);

        return $similar->filter(function (Opportunity $candidate) use ($opportunity) {
            $sameOrganization = $opportunity->organization_id
                && $candidate->organization_id
                && (int) $opportunity->organization_id === (int) $candidate->organization_id;

            $sameDeadline = $opportunity->deadline
                && $candidate->deadline
                && $opportunity->deadline->toDateString() === $candidate->deadline->toDateString();

            $sameApplyUrl = $opportunity->apply_url
                && $candidate->apply_url
                && $this->normalizeUrl($opportunity->apply_url) === $this->normalizeUrl($candidate->apply_url);

            $titleOverlap = $this->titlesLookRelated(
                $opportunity->normalized_title ?? $opportunity->title,
                $candidate->normalized_title ?? $candidate->title
            );

            return $sameOrganization || $sameDeadline || $sameApplyUrl || $titleOverlap;
        })->values();
    }

    protected function titlesLookRelated(?string $left, ?string $right): bool
    {
        $a = $this->normalizeTitle($left);
        $b = $this->normalizeTitle($right);
        if (!$a || !$b) {
            return false;
        }

        if ($a === $b) {
            return true;
        }

        similar_text($a, $b, $percent);

        return $percent >= 70;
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
