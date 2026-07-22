<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Application extends Model {
    protected $fillable = ['user_id', 'opportunity_id', 'status', 'notes', 'applied_at'];
    public function user() { return $this->belongsTo(User::class); }
    public function opportunity() { return $this->belongsTo(Opportunity::class); }
}