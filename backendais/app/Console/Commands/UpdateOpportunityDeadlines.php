<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\DeadlineService;
use Illuminate\Console\Command;

class UpdateOpportunityDeadlines extends Command
{
    protected $signature = 'opportunities:update-deadlines';

    protected $description = 'Mark active opportunities whose deadline has passed as expired/hidden (records kept as history)';

    public function handle(DeadlineService $deadlineService): int
    {
        $opportunities = Opportunity::where('status', 'active')
            ->whereNotNull('deadline')
            ->whereDate('deadline', '<', now()->toDateString())
            ->get();

        $updated = 0;
        foreach ($opportunities as $opportunity) {
            $opportunity->update([
                'status' => 'expired',
                'deadline_status' => 'expired',
                'last_checked_at' => now(),
            ]);
            $updated++;
        }

        $this->info("Marked {$updated} expired opportunities as hidden (history kept).");

        return self::SUCCESS;
    }
}
