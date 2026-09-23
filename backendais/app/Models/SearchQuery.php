<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SearchQuery extends Model {
    protected $fillable = ['query', 'category', 'last_run', 'active'];
    protected $casts = [
        'last_run' => 'datetime',
        'active' => 'boolean',
    ];
    public function searchResults() { return $this->hasMany(SearchResult::class, 'query_id'); }
}