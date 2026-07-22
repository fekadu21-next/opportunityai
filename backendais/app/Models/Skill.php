<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class Skill extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'category',
        'is_active',
        'created_by',
    ];
    protected $casts = [
        'is_active' => 'boolean',
    ];
    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function userSkills()
    {
        return $this->hasMany(UserSkill::class);
    }
}