<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class UserSkill extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'skill_id',
        'proficiency_level',
        'years_of_experience',
        'verified',
    ];
    protected $casts = [
        'verified' => 'boolean',
        'years_of_experience' => 'decimal:1',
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

    public function skill()
    {
        return $this->belongsTo(Skill::class);
    }
}