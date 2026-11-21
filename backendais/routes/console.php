<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Opportunity discovery & monitoring schedule
|--------------------------------------------------------------------------
*/

// Periodic automatic discovery (every 6 hours). Runs in QUEUE mode so the
// command returns quickly and the queue workers process candidates +
// embeddings in the background, respecting Gemini rate limits instead of
// blocking the scheduler process for the full sweep.
Schedule::command('opportunities:discover --queue')->everySixHours()->withoutOverlapping();

// After discovery, embed any new active opportunities that were saved without
// one. Also queued so heavy Gemini work lands on the workers.
Schedule::command('opportunities:generate-embeddings --queue')->everySixHours()->withoutOverlapping();

// Active opportunity monitoring: deadlines, official URLs, application URLs
Schedule::command('opportunities:monitor')->daily()->withoutOverlapping();

// Mark opportunities whose deadline has passed as expired/hidden (kept as history)
Schedule::command('opportunities:update-deadlines')->hourly()->withoutOverlapping();

// Re-derive deadline_status and Ethiopian eligibility from the columns already
// stored on each row. Keeps existing data consistent with EligibilityService /
// DeadlineService whenever those rules change.
Schedule::command('opportunities:refresh-metadata')->daily()->withoutOverlapping();
