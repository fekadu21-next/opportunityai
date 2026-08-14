<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Opportunity discovery & monitoring schedule
|--------------------------------------------------------------------------
*/

// Periodic automatic discovery (every 6 hours)
Schedule::command('opportunities:discover')->everySixHours()->withoutOverlapping();

// Active opportunity monitoring: deadlines, official URLs, application URLs
Schedule::command('opportunities:monitor')->daily()->withoutOverlapping();

// Stale opportunity revalidation (historical safety net)
Schedule::call(function () {
    $expired = \App\Models\Opportunity::where('deadline', '<', now()->toDateString())
        ->where('status', 'active')
        ->update(['status' => 'expired', 'deadline_status' => 'expired', 'last_checked_at' => now()]);
    \Illuminate\Support\Facades\Log::info('Stale opportunity cleanup', ['updated' => $expired]);
})->hourly();
