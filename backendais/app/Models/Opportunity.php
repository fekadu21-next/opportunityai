<?php

namespace App\Models;

use App\Casts\EmbeddingVector;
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
        'deadline_status',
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
