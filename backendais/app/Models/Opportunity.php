<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Opportunity extends Model
{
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
        'apply_url', // ✅ FIXED

        'image',
        'ai_summary',
        'status',

        // ✅ NEW FIELDS
        'degree',
        'study_field',
        'eligibility',
        'benefits',
        'location_type',
        'tags',
    ];

    protected $casts = [
        'tags' => 'array', // ✅ IMPORTANT
        'deadline' => 'date', // ✅ good practice
    ];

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
