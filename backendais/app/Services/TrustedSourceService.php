<?php

namespace App\Services;

use App\Models\TrustedSource;
use Illuminate\Support\Facades\Log;

class TrustedSourceService
{
    /**
     * Generate trusted source search queries for specific keywords
     */
    public function generateTrustedQueries(string $keyword, string $category = null): array
    {
        $sources = TrustedSource::active()
            ->withTrustScore(70)
            ->get();

        $queries = [];

        foreach ($sources as $source) {
            $query = "site:{$source->domain}";
            
            // Add source-specific URL pattern
            if ($source->url_pattern) {
                $query .= " {$source->url_pattern}";
            }
            
            // Add category-specific patterns
            if ($category) {
                $categoryPattern = $this->getCategoryPattern($category);
                if ($categoryPattern) {
                    $query .= " {$categoryPattern}";
                }
            }
            
            // Add user keyword
            if ($keyword) {
                $query .= " {$keyword}";
            }
            
            $queries[] = [
                'query' => $query,
                'source_id' => $source->id,
                'source_name' => $source->name,
                'domain' => $source->domain,
                'trust_score' => $source->trust_score,
            ];
        }

        // Sort by trust score
        usort($queries, function ($a, $b) {
            return $b['trust_score'] <=> $a['trust_score'];
        });

        return $queries;
    }

    /**
     * Get category-specific search patterns
     */
    private function getCategoryPattern(string $category): string
    {
        $patterns = [
            'scholarship' => 'scholarship fellowship grant',
            'job' => 'job career employment vacancy',
            'internship' => 'internship trainee placement',
            'training' => 'training program course bootcamp workshop',
            'competition' => 'competition contest hackathon challenge award',
        ];

        return $patterns[strtolower($category)] ?? '';
    }

    /**
     * Get mixed search strategy (trusted sources + general web)
     */
    public function getMixedSearchStrategy(string $keyword, string $category = null): array
    {
        $strategy = [
            'trusted_queries' => [],
            'general_queries' => [],
        ];

        // Get trusted source queries (70% of search strategy)
        $trustedQueries = $this->generateTrustedQueries($keyword, $category);
        $strategy['trusted_queries'] = array_slice($trustedQueries, 0, 10);

        // Add some general queries for broader coverage (30%)
        $strategy['general_queries'] = $this->generateGeneralQueries($keyword, $category);

        return $strategy;
    }

    /**
     * Generate general web search queries
     */
    private function generateGeneralQueries(string $keyword, string $category = null): array
    {
        $queries = [];

        // Ethiopia-specific general queries
        if ($keyword) {
            $queries[] = [
                'query' => "{$keyword} Ethiopia",
                'type' => 'ethiopia_specific',
            ];
            $queries[] = [
                'query' => "{$keyword} African students",
                'type' => 'africa_specific',
            ];
        }

        // Category-specific general queries
        if ($category) {
            $categoryQueries = [
                'scholarship' => [
                    "{$keyword} fully funded scholarship",
                    "{$keyword} international scholarship 2026",
                    "{$keyword} scholarship for developing countries",
                ],
                'job' => [
                    "{$keyword} international job",
                    "{$keyword} remote job worldwide",
                    "{$keyword} professional career opportunity",
                ],
                'internship' => [
                    "{$keyword} paid internship",
                    "{$keyword} international internship program",
                    "{$keyword} professional internship",
                ],
                'training' => [
                    "{$keyword} training program 2026",
                    "{$keyword} professional certification training",
                    "{$keyword} free training bootcamp",
                ],
                'competition' => [
                    "{$keyword} competition 2026",
                    "{$keyword} global hackathon challenge",
                    "{$keyword} student contest award",
                ],
            ];

            if (isset($categoryQueries[strtolower($category)])) {
                foreach ($categoryQueries[strtolower($category)] as $query) {
                    $queries[] = [
                        'query' => $query,
                        'type' => 'category_specific',
                    ];
                }
            }
        }

        return $queries;
    }

    /**
     * Check if a URL is from a trusted source
     */
    public function isUrlFromTrustedSource(string $url): ?TrustedSource
    {
        return TrustedSource::isDomainTrusted($url);
    }

    /**
     * Get trust score for a URL
     */
    public function getUrlTrustScore(string $url): int
    {
        $trustedSource = $this->isUrlFromTrustedSource($url);
        return $trustedSource ? $trustedSource->trust_score : 0;
    }

    /**
     * Record successful opportunity discovery from a trusted source
     */
    public function recordSuccess(string $url): void
    {
        $trustedSource = $this->isUrlFromTrustedSource($url);
        if ($trustedSource) {
            $trustedSource->incrementOpportunitiesFound();
            Log::info('Trusted source success recorded', [
                'source' => $trustedSource->name,
                'domain' => $trustedSource->domain,
                'url' => $url,
            ]);
        }
    }

    /**
     * Get trusted sources by performance
     */
    public function getTopPerformingSources(int $limit = 10): \Illuminate\Database\Eloquent\Collection
    {
        return TrustedSource::active()
            ->orderByDesc('opportunities_found')
            ->orderByDesc('trust_score')
            ->limit($limit)
            ->get();
    }

    /**
     * Add new trusted source (admin function)
     */
    public function addTrustedSource(array $data): TrustedSource
    {
        $source = TrustedSource::create([
            'name' => $data['name'],
            'domain' => $data['domain'],
            'url_pattern' => $data['url_pattern'] ?? null,
            'source_type' => $data['source_type'],
            'description' => $data['description'] ?? null,
            'country' => $data['country'] ?? null,
            'trust_score' => $data['trust_score'] ?? 80,
            'is_active' => $data['is_active'] ?? true,
            'added_by' => $data['added_by'] ?? null,
        ]);

        Log::info('New trusted source added', [
            'name' => $source->name,
            'domain' => $source->domain,
            'added_by' => $source->added_by,
        ]);

        return $source;
    }

    /**
     * Update trusted source (admin function)
     */
    public function updateTrustedSource(int $id, array $data): ?TrustedSource
    {
        $source = TrustedSource::find($id);
        if (!$source) {
            return null;
        }

        $source->update($data);

        Log::info('Trusted source updated', [
            'id' => $source->id,
            'name' => $source->name,
        ]);

        return $source;
    }

    /**
     * Deactivate trusted source (admin function)
     */
    public function deactivateTrustedSource(int $id): bool
    {
        $source = TrustedSource::find($id);
        if (!$source) {
            return false;
        }

        $source->update(['is_active' => false]);

        Log::info('Trusted source deactivated', [
            'id' => $source->id,
            'name' => $source->name,
        ]);

        return true;
    }

    /**
     * Adjust trust score based on feedback
     */
    public function adjustTrustScore(int $sourceId, int $adjustment): void
    {
        $source = TrustedSource::find($sourceId);
        if ($source) {
            $newScore = max(0, min(100, $source->trust_score + $adjustment));
            $source->update(['trust_score' => $newScore]);
            
            Log::info('Trust score adjusted', [
                'source' => $source->name,
                'old_score' => $source->trust_score,
                'new_score' => $newScore,
                'adjustment' => $adjustment,
            ]);
        }
    }
}