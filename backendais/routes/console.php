<?php

use Illuminate\Support\Facades\Schedule;
use App\Services\FetchOpportunityService;
use App\Models\Opportunity;

Schedule::call(function () {
    app(FetchOpportunityService::class)->run();
})->cron('0 */8 * * *');

// CLEANUP JOB: Run daily to expire old opportunities
Schedule::call(function () {
    Opportunity::where('deadline', '<', now()->toDateString())
               ->where('status', 'active')
               ->update(['status' => 'expired']);
})->daily();