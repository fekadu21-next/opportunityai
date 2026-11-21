<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\DeadlineService;
use App\Services\OpportunityExtractionService;
use App\Services\WebPageFetcher;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class RepairDeadlineRaw extends Command
{
    protected $signature = 'opportunities:repair-deadline-raw
        {--limit=50 : Maximum records to process per run}
        {--dry-run : Show what would be changed without actually changing}
        {--refetch : Re-fetch the page content to extract deadlines}';

    protected $description = 'Backfill deadline_raw for existing records that are missing it';

    public function handle(
        OpportunityExtractionService $extractionService,
        DeadlineService $deadlineService,
        WebPageFetcher $webPageFetcher
    ): int {
        $limit = (int) $this->option('limit');
        $dryRun = $this->option('dry-run');
        $refetch = $this->option('refetch');

        // Find opportunities with deadline but no deadline_raw
        $opportunities = Opportunity::whereNull('deadline_raw')
            ->whereNotNull('deadline')
            ->limit($limit)
            ->get();

        $this->info("Found {$opportunities->count()} opportunities with deadline but no deadline_raw");

        if ($opportunities->count() === 0) {
            $this->info('No records to repair.');
            return self::SUCCESS;
        }

        $repaired = 0;
        foreach ($opportunities as $opportunity) {
            $rawDeadline = null;

            if ($refetch) {
                // Re-fetch the page and extract deadline from content
                $url = $opportunity->official_url ?? $opportunity->source_url;
                if (!$url) {
                    $this->warn("  ID {$opportunity->id}: No URL found, using existing deadline as raw");
                    $rawDeadline = $opportunity->deadline->toDateString();
                } else {
                    $this->info("  ID {$opportunity->id}: Re-fetching {$url}...");
                    $fetch = $webPageFetcher->fetch($url);
                    if (!$fetch['success']) {
                        $this->warn("  ID {$opportunity->id}: Failed to fetch page, using existing deadline as raw");
                        $rawDeadline = $opportunity->deadline->toDateString();
                    } else {
                        $content = $fetch['content'];
                        $extracted = $extractionService->extractDeadlinesFromContent($content);
                        $rawDeadline = $extracted['deadline_raw'] ?? null;

                        if (!$rawDeadline) {
                            $this->warn("  ID {$opportunity->id}: No deadline found in re-fetched content, using existing deadline as raw");
                            $rawDeadline = $opportunity->deadline->toDateString();
                        }
                    }
                }
            } else {
                // Try to extract deadline_raw from ai_summary
                $aiSummary = $opportunity->ai_summary;
                if (!$aiSummary) {
                    $this->warn("  ID {$opportunity->id}: No ai_summary found, using existing deadline as raw");
                    $rawDeadline = $opportunity->deadline->toDateString();
                } else {
                    $summaryData = json_decode($aiSummary, true);
                    if (!$summaryData || !isset($summaryData['extraction'])) {
                        $this->warn("  ID {$opportunity->id}: Invalid ai_summary format, using existing deadline as raw");
                        $rawDeadline = $opportunity->deadline->toDateString();
                    } else {
                        $extraction = $summaryData['extraction'];
                        $rawDeadline = $extraction['deadline_raw'] ?? $extraction['deadline'] ?? null;

                        if (!$rawDeadline) {
                            $this->warn("  ID {$opportunity->id}: No deadline in extraction data, using existing deadline as raw");
                            $rawDeadline = $opportunity->deadline->toDateString();
                        }
                    }
                }
            }

            // Re-parse the raw deadline with improved logic
            $reparsed = $extractionService->parseFlexibleDate($rawDeadline);

            if ($dryRun) {
                $this->line("  ID {$opportunity->id}: Would set deadline_raw = '{$rawDeadline}' (reparsed: " . ($reparsed ?? 'NULL') . ")");
                $repaired++;
                continue;
            }

            // Update the record
            $opportunity->update([
                'deadline_raw' => $rawDeadline,
            ]);

            // Re-validate the deadline with the new raw value
            $deadlineService->revalidate($opportunity);

            $this->info("  ID {$opportunity->id}: Repaired deadline_raw = '{$rawDeadline}'");
            $repaired++;
        }

        $this->info("Repaired {$repaired} opportunities.");

        return self::SUCCESS;
    }
}
