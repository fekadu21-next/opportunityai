<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class TrustedSource extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'domain',
        'url_pattern',
        'source_type',
        'description',
        'country',
        'trust_score',
        'is_active',
        'opportunities_found',
        'last_successfully_used',
        'added_by',
    ];

    protected $casts = [
        'trust_score' => 'integer',
        'is_active' => 'boolean',
        'opportunities_found' => 'integer',
        'last_successfully_used' => 'datetime',
    ];
    /**
     * Relationship: Trusted source added by a user (admin)
     */
    public function addedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'added_by');
    }
    /**
     * Scope: Get only active trusted sources
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
    /**
     * Scope: Get sources by type
     */
    public function scopeByType($query, string $type)
    {
        return $query->where('source_type', $type);
    }
    /**
     * Scope: Get sources with minimum trust score
     */
    public function scopeWithTrustScore($query, int $minScore)
    {
        return $query->where('trust_score', '>=', $minScore);
    }
    /**
     * Increment opportunities found counter
     */
    public function incrementOpportunitiesFound(): void
    {
        $this->increment('opportunities_found');
        $this->update(['last_successfully_used' => now()]);
    }
    /**
     * Generate search query for this trusted source
     */
    public function generateSearchQuery(string $keyword = ''): string
    {
        $baseQuery = "site:{$this->domain}";
        if ($this->url_pattern) {
            $baseQuery .= " {$this->url_pattern}";
        }
        
        if ($keyword) {
            $baseQuery .= " {$keyword}";
        }
        
        return $baseQuery;
    }

    /**
     * Check if domain matches trusted source
     */
    public static function isDomainTrusted(string $url): ?TrustedSource
    {
        $domain = parse_url($url, PHP_URL_HOST);
        if (!$domain) {
            return null;
        }

        // Extract main domain (remove subdomains)
        $mainDomain = implode('.', array_slice(explode('.', $domain), -2));

        return static::active()
            ->where('domain', 'LIKE', '%' . $mainDomain . '%')
            ->first();
    }

    /**
     * Get trusted sources ordered by trust score and recent success
     */
    public static function getRankedSources(): \Illuminate\Database\Eloquent\Collection
    {
        return static::active()
            ->orderByDesc('trust_score')
            ->orderByDesc('last_successfully_used')
            ->get();
    }
}
