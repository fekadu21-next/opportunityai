<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Recommendation extends Model
{
    use HasFactory;


    protected $fillable = [

        // Relationships
        'user_id',
        'opportunity_id',
        
        // Final recommendation score
        'match_score',


        // Score breakdown
        'preferred_country_score',
        'field_score',
        'degree_score',
        'gpa_score',
        'skills_score',
        'other_score',


        // Explanation
        'reason',
        'matched_fields',


        // User interaction tracking
        'viewed',
        'clicked',
        'applied',

    ];
    protected $casts = [

        // JSON column
        'matched_fields' => 'array',


        // Boolean columns
        'viewed' => 'boolean',
        'clicked' => 'boolean',
        'applied' => 'boolean',


        // Scores
        'match_score' => 'float',
        'preferred_country_score' => 'float',
        'field_score' => 'float',
        'degree_score' => 'float',
        'gpa_score' => 'float',
        'skills_score' => 'float',
        'other_score' => 'float',

    ];
    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
    // Recommendation belongs to a student
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    // Recommendation belongs to an opportunity
    public function opportunity()
    {
        return $this->belongsTo(Opportunity::class);
    }
}