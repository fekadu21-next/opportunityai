<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SearchResult extends Model {
    protected $fillable = ['query_id', 'title', 'url', 'snippet', 'strategy', 'source_id', 'processed'];
    public function searchQuery() { return $this->belongsTo(SearchQuery::class, 'query_id'); }
    public function aiProcessingLogs() { return $this->hasMany(AiProcessingLog::class); }
}