<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use App\Services\DeadlineService;
use App\Services\EligibilityService;
use Illuminate\Console\Command;

/**
 * Re-derives the two fields the listing pages depend on, for rows that were
 * saved by an older version of the pipeline:
 *
 *  - deadline / deadline_status: rows whose stored deadline is bogus (the
 *    extractor copied the crawl date) are reset to "not stated" so they stop
 *    being silently hidden from every list.
 *  - ethiopian_eligibility / eligibility_reasoning: recomputed from the
 *    eligibility columns already stored on the row, so fixes made to
 *    EligibilityService reach existing data.
 *
 * Both recomputations are pure functions of data already in the row, so this
 * is safe to re-run.
 */
class RefreshOpportunityMetadata extends Command
{
    protected $signature = 'opportunities:refresh-metadata
                            {--deadlines : Only re-derive deadline / deadline_status}
                            {--eligibility : Only re-derive Ethiopian eligibility}
                            {--restore-hidden : Also un-hide rows whose only reason for hiding was a bogus deadline}
                            {--id=* : Limit to specific opportunity IDs}
                            {--chunk=200 : Rows per query chunk}';

    protected $description = 'Recompute deadline_status and ethiopian_eligibility for stored opportunities';

    public function handle(DeadlineService $deadlineService, EligibilityService $eligibilityService): int
    {
        $onlyDeadlines = (bool) $this->option('deadlines');
        $onlyEligibility = (bool) $this->option('eligibility');
        $runDeadlines = $onlyEligibility ? false : true;
        $runEligibility = $onlyDeadlines ? false : true;

        if (!$onlyDeadlines && !$onlyEligibility) {
            $this->components->info('Recomputing deadlines and eligibility (pass --deadlines or --eligibility to narrow).');
        }

        $query = Opportunity::query();
        $ids = (array) $this->option('id');
        if ($ids !== []) {
            $query->whereIn('id', $ids);
        }

        $deadlineChanged = 0;
        $eligibilityChanged = 0;
        $restored = 0;

        $query->orderBy('id')->chunk((int) $this->option('chunk'), function ($opportunities) use (
            $deadlineService,
            $eligibilityService,
            $runDeadlines,
            $runEligibility,
            &$deadlineChanged,
            &$eligibilityChanged,
            &$restored
        ) {
            foreach ($opportunities as $opportunity) {
                $updates = [];

                if ($runDeadlines) {
                    $wasHiddenByDeadline = $opportunity->deadline_status === 'expired';
                    $result = $deadlineService->validate(
                        $opportunity->deadline?->toDateString(),
                        $opportunity->published_at?->toDateString()
                    );

                    if ($result['deadline'] !== $opportunity->deadline?->toDateString()
                        || $result['status'] !== $opportunity->deadline_status) {
                        $updates['deadline'] = $result['deadline'];
                        $updates['deadline_status'] = $result['status'];
                        $deadlineChanged++;
                    }

                    // A row that was hidden purely because of a fabricated
                    // deadline becomes visible again now that the deadline is
                    // correctly recorded as "not stated".
                    if ($wasHiddenByDeadline
                        && $this->option('restore-hidden')
                        && $result['status'] === 'unavailable'
                        && $opportunity->status === 'expired') {
                        $updates['status'] = 'active';
                        $restored++;
                    }
                }

if ($runEligibility) {
                        $result = $eligibilityService->determine([
                            'eligibility_requirements' => $opportunity->eligibility_requirements,
                            'description' => $opportunity->description,
                            'eligible_countries' => $opportunity->eligible_countries,
                            'location_type' => $opportunity->location_type,
                        ]);

                    if ($result['status'] !== $opportunity->ethiopian_eligibility
                        || $result['reasoning'] !== $opportunity->eligibility_reasoning) {
                        $updates['ethiopian_eligibility'] = $result['status'];
                        $updates['eligibility_reasoning'] = $result['reasoning'];
                        $eligibilityChanged++;
                    }
                }

                if ($updates !== []) {
                    $updates['last_checked_at'] = now();
                    $opportunity->update($updates);
                }
            }
        });

        $this->newLine();
        $this->components->twoColumnDetail('Deadline rows corrected', (string) $deadlineChanged);
        $this->components->twoColumnDetail('Eligibility rows corrected', (string) $eligibilityChanged);
        if ($this->option('restore-hidden')) {
            $this->components->twoColumnDetail('Rows un-hidden', (string) $restored);
        }

        return self::SUCCESS;
    }
}