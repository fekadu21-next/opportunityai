<?php

namespace App\Models;

use App\Casts\EmbeddingVector;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Opportunity extends Model
{
    protected $hidden = [
        'embedding',
    ];

    protected $fillable = [
        'organization_id',
        'category_id',
        'country_id',

        'title',
        'description',
        'requirements',

        'funding',
        'salary',
        'deadline',
        'deadline_raw',
        'deadline_status',
        'deadline_status_reason',

        'official_url',
        'source_url',
        'apply_url',

        'image',
        'ai_summary',
        'status',

        // Education & field
        'degree',
        'study_field',
        'eligibility',
        'eligibility_requirements',
        'benefits',
        'location_type',
        'tags',

        // Pipeline enhancement fields
        'ethiopian_eligibility',
        'eligibility_reasoning',
        'eligible_countries',
        'source_verification_status',
        'source_verification_reason',
        'application_url_verified',
        'application_domain',
        'application_verification_reason',
        'application_checked_at',
        'last_checked_at',
        'canonical_url',
        'content_hash',
        'normalized_title',
        'opportunity_type',
        'study_level',
        'application_method',
        'published_at',

        // Trust & verification (renamed from fraud_score)
        'trust_score',
        'is_verified',
        'verification_date',
        'verification_status',
        'verification_reasons',
        'risk_factors',

        // Semantic search fields
        'embedding',
        'embedding_model',
        'embedding_version',
        'embedding_generated_at',
    ];

    protected $casts = [
        'tags' => 'array',
        'deadline' => 'date',
        'risk_factors' => 'array',
        'verification_date' => 'datetime',
        'eligible_countries' => 'array',
        'verification_reasons' => 'array',
        'last_checked_at' => 'datetime',
        'application_checked_at' => 'datetime',
        'published_at' => 'datetime',
        'embedding' => EmbeddingVector::class,
        'embedding_generated_at' => 'datetime',
    ];

    /**
     * `deadline_passed` is a derived value, not a column, but the React cards
     * already read it to render the "Deadline Passed" badge and to disable the
     * Apply button. Appending it here guarantees every endpoint (search, list,
     * show, similar) sends the flag instead of leaving it undefined.
     */
    protected $appends = ['deadline_passed', 'has_deadline'];

    protected function deadlinePassed(): Attribute
    {
        return Attribute::get(function (): bool {
            if ($this->deadline_status === 'expired') {
                return true;
            }

            return $this->deadline !== null && $this->deadline->lt(now()->startOfDay());
        });
    }

    /**
     * True only when the source page actually published a closing date.
     * A null deadline means "not stated by the source", never "always open".
     */
    protected function hasDeadline(): Attribute
    {
        return Attribute::get(fn (): bool => $this->deadline !== null);
    }

    public function hasEmbedding(): bool
    {
        return is_array($this->embedding) && $this->embedding !== [];
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function country()
    {
        return $this->belongsTo(Country::class);
    }
}
