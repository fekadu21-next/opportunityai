<?php

namespace App\Services;

use App\Models\User;
use App\Models\Opportunity;
use App\Models\Recommendation;

class RecommendationService
{

    protected MatchingScoreService $scoreService;
    protected FetchOpportunityService $fetchService;

    public function __construct(
        MatchingScoreService $scoreService,
        FetchOpportunityService $fetchService
    )
    {
        $this->scoreService=$scoreService;
        $this->fetchService=$fetchService;
    }

    public function generate(User $user)
    {
        $profile=$user->profile;

        if(!$profile)
        {
            return [];
        }

        $opportunities=
        Opportunity::with([
            'country',
            'organization',
            'category'
        ])
        ->where('status','active')
        ->where(function ($q) {
            $q->whereNull('deadline_status')
                ->orWhere('deadline_status', '!=', 'expired');
        })
        ->get();

        $recommendations=[];

        foreach($opportunities as $opportunity)
        {

            $scores=
            $this->scoreService
            ->calculate(
                $profile,
                $opportunity
            );

            if($scores['match_score'] >= 50)
            {

                $recommendations[]=
                Recommendation::updateOrCreate(

                    [
                        'user_id'=>$user->id,

                        'opportunity_id'=>$opportunity->id
                    ],


                    array_merge($scores, [
                        'reason'=> "Matched based on your profile"
                    ])

                );


            }


        }

        // ==========================================
        // AUTOMATED FALLBACK: If no matches in DB,
        // search the web for this specific profile!
        // ==========================================
        if (count($recommendations) === 0) {
            $degree = $profile->degree ?? '';
            $field = $profile->field_of_study ?? '';
            
            // Preferred country (if multiple, take the first one)
            $country = '';
            if ($profile->preferred_countries && $profile->preferred_countries->count() > 0) {
                $country = $profile->preferred_countries->first()->name;
            }

            $queryParts = array_filter([$degree, $field, 'opportunities', $country]);
            
            if (count($queryParts) > 1) { // ensuring it has at least degree/field
                $query = implode(' ', $queryParts);
                // Trigger SYNCHRONOUS SERP extraction job (max 3 items for speed)
                $this->fetchService->fetchForQuery($query, 3, true);

                // RE-FETCH Opportunities from database and RE-MATCH to display immediately
                $opportunities = Opportunity::with(['country', 'organization', 'category'])
                    ->where('status', 'active')
                    ->where(function ($q) {
                        $q->whereNull('deadline_status')
                            ->orWhere('deadline_status', '!=', 'expired');
                    })
                    ->get();
                
                foreach($opportunities as $opportunity) {
                    $scores = $this->scoreService->calculate($profile, $opportunity);
                    if($scores['match_score'] >= 50) {
                        $recommendations[] = Recommendation::updateOrCreate(
                            ['user_id' => $user->id, 'opportunity_id' => $opportunity->id],
                            array_merge($scores, ['reason' => "Matched based on your profile"])
                        );
                    }
                }
            }
        }


        return $recommendations;

    }


}