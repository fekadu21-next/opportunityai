<?php

namespace App\Jobs;

use App\Models\Opportunity;
use App\Models\User;
use App\Models\Recommendation;
use App\Services\MatchingScoreService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class GenerateRecommendationsForOpportunityJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $opportunity;

    /**
     * Create a new job instance.
     */
    public function __construct(Opportunity $opportunity)
    {
        $this->opportunity = $opportunity;
    }

    /**
     * Execute the job.
     */
    public function handle(MatchingScoreService $scoreService): void
    {
        // Get all users who have a profile
        $users = User::has('profile')->with('profile')->get();

        foreach ($users as $user) {
            $scores = $scoreService->calculate($user->profile, $this->opportunity);

            if ($scores['match_score'] >= 50) {
                Recommendation::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'opportunity_id' => $this->opportunity->id
                    ],
                    array_merge($scores, [
                        'reason' => "Matched based on your profile"
                    ])
                );
            }
        }
    }
}
