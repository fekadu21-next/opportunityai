<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProcessedUrl extends Model
{
    protected $fillable = [
        'url',
        'canonical_url',
        'status',
        'result_type',
        'failure_reason',
        'processed_at',
    ];

    protected $casts = [
        'processed_at' => 'datetime',
    ];

    public function scopeProcessed($query)
    {
        return $query->where('status', 'processed');
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }
}
