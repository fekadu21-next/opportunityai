<?php

namespace App\Services;

use App\Jobs\ExtractOpportunityJob;
use App\Models\SearchQuery;
use App\Models\SearchResult;
use App\Models\Opportunity;
use App\Services\GeminiService;
use App\Services\CountryService;
use App\Services\OrganizationService;
use Illuminate\Support\Facades\Log;

class FetchOpportunityService
{
    protected $serpService;

    public function __construct(SerpService $serpService)
    {
        $this->serpService = $serpService;
    }

    private function getSearchQueries()
    {
        return [
            // Jobs
            "jobs in Ethiopia",
            "remote jobs worldwide",
            "marketing jobs worldwide",
            "finance jobs worldwide",
            "NGO jobs Africa",

            // Internships
            "paid internships worldwide",
            "business internships abroad",
            "engineering internships",

            // Scholarships
            "fully funded bachelor scholarships",
            "masters scholarships",
            "phd scholarships",
            "scholarships for Africans"
        ];
    }

    public function run()
    {
        $queries=$this->getSearchQueries();

        foreach($queries as $query)
        {
            $this->fetchForQuery($query,10);
        }
    }

    public function fetchForQuery($query, $limit = 10, bool $runSync = false)
    {
        try {
            $searchQuery = SearchQuery::updateOrCreate(
                ['query' => $query],
                [
                    'last_run' => now(),
                    'active' => true,
                ]
            );

            $results = $this->serpService->search($query);
            $results = array_slice($results, 0, $limit);

            foreach ($results as $result) {
                if (empty($result['link'])) {
                    continue;
                }

                $searchResult = SearchResult::firstOrCreate(
                    ['url' => $result['link']],
                    [
                        'query_id' => $searchQuery->id,
                        'title' => $result['title'] ?? null,
                        'snippet' => $result['snippet'] ?? null,
                        'processed' => false,
                    ]
                );

                if ($searchResult->processed && Opportunity::where('source_url', $searchResult->url)->exists()) {
                    continue;
                }

                $job = new ExtractOpportunityJob($searchResult, $runSync);

                if ($runSync) {
                    $job->handle(
                        app(GeminiService::class),
                        app(CountryService::class),
                        app(OrganizationService::class)
                    );
                } else {
                    ExtractOpportunityJob::dispatch($searchResult, false);
                }
            }
        } catch (\Exception $e) {
            Log::error('Fetch failed ' . $e->getMessage());
        }
    }
}