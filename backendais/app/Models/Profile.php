<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class Profile extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'country_id',
        'university',
        'degree',
        'field_of_study',
        'gpa',
        'graduation_year',
        'english_level',
        'bio',
        'interests',
        'profile_photo',
        'preferred_countries',
        'saved_opportunities_count',
        'applied_opportunities_count',
    ];

    protected $casts = [
        'interests' => 'array',
        'preferred_countries' => 'array',
    ];
    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function country()
    {
        return $this->belongsTo(Country::class);
    }
    public function getPreferredCountries()
{
    return \App\Models\Country::whereIn('id', $this->preferred_countries ?? [])->get();
}
}