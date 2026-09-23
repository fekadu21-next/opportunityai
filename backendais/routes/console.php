<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Opportunity discovery & monitoring schedule
|--------------------------------------------------------------------------
*/

// Periodic automatic discovery (every 6 hours). discovery runs synchronously
// (default) so candidates are fully processed without a queue worker.
Schedule::command('opportunities:discover')->everySixHours()->withoutOverlapping();
// After discovery, generate embeddings for any new active opportunities that
// were saved without one (also synchronous).
Schedule::command('opportunities:generate-embeddings')->everySixHours()->withoutOverlapping();

// Active opportunity monitoring: deadlines, official URLs, application URLs
Schedule::command('opportunities:monitor')->daily()->withoutOverlapping();

// Mark opportunities whose deadline has passed as expired/hidden (kept as history)
Schedule::command('opportunities:update-deadlines')->hourly()->withoutOverlapping();
