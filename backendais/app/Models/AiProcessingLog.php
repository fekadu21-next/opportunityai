<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AiProcessingLog extends Model {
    protected $fillable = ['search_result_id', 'processing_status', 'confidence', 'tokens_used', 'processing_time', 'error_message'];
    public function searchResult() { return $this->belongsTo(SearchResult::class); }
}