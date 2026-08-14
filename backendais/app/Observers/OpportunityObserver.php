<?php

namespace App\Observers;

use App\Models\Opportunity;
use App\Models\Recommendation;
use App\Jobs\GenerateRecommendationsForOpportunityJob;

class OpportunityObserver
{
    /**
     * Handle the Opportunity "created" event.
     */
    public function created(Opportunity $opportunity): void
    {
        // When a new opportunity is created, match it against all users
        if ($opportunity->status === 'active') {
            GenerateRecommendationsForOpportunityJob::dispatch($opportunity);
        }
    }

    /**
     * Handle the Opportunity "updated" event.
     */
    public function updated(Opportunity $opportunity): void
    {
        // If an opportunity's status changes to active, generate recommendations
        if ($opportunity->wasChanged('status') && $opportunity->status === 'active') {
            GenerateRecommendationsForOpportunityJob::dispatch($opportunity);
        }

        // If an opportunity expires or becomes inactive, delete related recommendations
        if ($opportunity->wasChanged('status') && $opportunity->status !== 'active') {
            Recommendation::where('opportunity_id', $opportunity->id)->delete();
        }
    }

    /**
     * Handle the Opportunity "deleted" event.
     */
    public function deleted(Opportunity $opportunity): void
    {
        Recommendation::where('opportunity_id', $opportunity->id)->delete();
    }

    /**
     * Handle the Opportunity "restored" event.
     */
    public function restored(Opportunity $opportunity): void
    {
        if ($opportunity->status === 'active') {
            GenerateRecommendationsForOpportunityJob::dispatch($opportunity);
        }
    }

    /**
     * Handle the Opportunity "force deleted" event.
     */
    public function forceDeleted(Opportunity $opportunity): void
    {
        Recommendation::where('opportunity_id', $opportunity->id)->delete();
    }
}
