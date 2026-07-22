<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SearchQuery extends Model {
    protected $fillable = ['query', 'category', 'last_run', 'active'];
    public function searchResults() { return $this->hasMany(SearchResult::class, 'query_id'); }
}