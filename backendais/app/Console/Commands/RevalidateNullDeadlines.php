<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\DeadlineService;
use Illuminate\Console\Command;

class RevalidateNullDeadlines extends Command
{
    protected $signature = 'opportunities:revalidate-null-deadlines
        {--limit=100 : Maximum records to process per run}';

    protected $description = 'Revalidate opportunities with NULL deadline and deadline_raw to set proper status';

    public function handle(DeadlineService $deadlineService): int
    {
        $limit = (int) $this->option('limit');

        // Find opportunities with both deadline and deadline_raw as NULL
        $opportunities = Opportunity::whereNull('deadline')
            ->whereNull('deadline_raw')
            ->limit($limit)
            ->get();

        $this->info("Found {$opportunities->count()} opportunities with NULL deadline and deadline_raw");

        if ($opportunities->count() === 0) {
            $this->info('No records to revalidate.');
            return self::SUCCESS;
        }

        $revalidated = 0;
        foreach ($opportunities as $opportunity) {
            $result = $deadlineService->revalidate($opportunity);
            $this->info("  ID {$opportunity->id}: {$result['status']} - {$result['reason']}");
            $revalidated++;
        }

        $this->info("Revalidated {$revalidated} opportunities.");

        return self::SUCCESS;
    }
}
