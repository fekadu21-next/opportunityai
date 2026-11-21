<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\DeadlineService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class RevalidateDeadlines extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'opportunities:revalidate-deadlines
                            {--limit=200 : Number of opportunities to revalidate}
                            {--all : Revalidate all opportunities with null deadline or unavailable status}
                            {--fetch : Fetch live page content for missing deadlines}
                            {--dry-run : Show what would be changed without making changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Revalidate deadlines for opportunities with unavailable or missing deadlines to recover dates or assign rolling status';

    /**
     * Execute the console command.
     */
    public function handle(DeadlineService $deadlineService, \App\Services\WebPageFetcher $webPageFetcher)
    {
        $limit = (int) $this->option('limit');
        $dryRun = (bool) $this->option('dry-run');
        $all = (bool) $this->option('all');
        $shouldFetch = (bool) $this->option('fetch');

        $this->info("Revalidating deadlines for opportunities with missing or unavailable status...");

        $query = Opportunity::with('category');

        if ($all) {
            $query->where(function ($q) {
                $q->whereNull('deadline')
                    ->orWhere('deadline_status', 'unavailable');
            });
        } else {
            $query->where('deadline_status', 'unavailable')
                ->where(function ($q) {
                    $q->whereNotNull('deadline_raw')
                        ->orWhereNull('deadline');
                });
        }

        $opportunities = $query->limit($limit)->get();

        $this->info("Found {$opportunities->count()} opportunities to revalidate.");

        if ($opportunities->count() === 0) {
            $this->info("No opportunities need revalidation.");
            return Command::SUCCESS;
        }

        $recovered = 0;
        $failed = 0;

        foreach ($opportunities as $opportunity) {
            $this->line("\nProcessing: {$opportunity->title}");
            $this->line("  Raw deadline: {$opportunity->deadline_raw}");
            $this->line("  Current status: {$opportunity->deadline_status}");

            if ($dryRun) {
                $this->line("  [DRY RUN] Would attempt to re-parse deadline");
                continue;
            }

            try {
                $content = null;
                if ($shouldFetch) {
                    $url = $opportunity->official_url ?: $opportunity->source_url;
                    if ($url) {
                        $fetch = $webPageFetcher->fetch($url);
                        if ($fetch['success']) {
                            $content = $fetch['content'];
                        }
                    }
                }

                $result = $deadlineService->revalidate($opportunity, $content);

                if ($result['deadline'] !== null) {
                    $this->line("  ✓ Recovered deadline: {$result['deadline']}");
                    $this->line("  New status: {$result['status']}");
                    $recovered++;
                } elseif ($result['status'] === 'active') {
                    $this->line("  ✓ Active rolling deadline: {$result['reason']}");
                    $recovered++;
                } else {
                    $this->line("  ✗ Stated unavailable: {$result['reason']}");
                    $failed++;
                }
            } catch (\Exception $e) {
                $this->error("  Error: {$e->getMessage()}");
                $failed++;
            }
        }

        $this->newLine();
        $this->info("Summary:");
        $this->line("  Total processed: {$opportunities->count()}");
        $this->line("  Recovered: {$recovered}");
        $this->line("  Still unavailable: {$failed}");

        if (!$dryRun && $recovered > 0) {
            $this->info("Successfully recovered {$recovered} deadlines!");
        }

        return Command::SUCCESS;
    }
}
