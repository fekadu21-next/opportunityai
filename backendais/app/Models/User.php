<?php
namespace App\Models;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasFactory, Notifiable;
    protected $fillable = [
        'role_id',
        'name',
        'email',
        'password',
    ];
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    // User belongs to one Role
    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    // User has one Profile
    public function profile()
    {
        return $this->hasOne(Profile::class);
    }

    // User has many UserSkills
    public function userSkills()
    {
        return $this->hasMany(UserSkill::class);
    }

    public function recommendations()
{
    return $this->hasMany(
        Recommendation::class
    );
}
    // User created many Skills (Admin)
    public function createdSkills()
    {
        return $this->hasMany(Skill::class, 'created_by');
    }
}