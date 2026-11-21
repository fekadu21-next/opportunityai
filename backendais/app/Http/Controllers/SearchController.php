<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Opportunity;
use App\Services\NLPService;
use App\Services\FetchOpportunityService;

class SearchController extends Controller
{
    public function search(Request $request)
    {
        $query = $request->q;

        // 1. NLP processing
        $filters = app(NLPService::class)->extractKeywords($query);

        $keywords = $filters['keywords'] ?? $query;
        $categoryName = $filters['category'] ?? null;
        $countryName = $filters['country'] ?? null;

        // 2. Build DB query
        $dbQuery = Opportunity::with(['organization', 'category', 'country'])
            ->where('status', 'active')
            ->whereDate('deadline', '>=', now())
            ->where('title', 'like', "%$keywords%");

        // 3. Apply category filter
        if ($categoryName) {
            $dbQuery->whereHas('category', function ($q) use ($categoryName) {
                $q->where('name', 'ilike', "%$categoryName%")
                  ->orWhere('slug', 'ilike', "%$categoryName%");
            });
        }

        // 4. Apply country filter
        if ($countryName) {
            $dbQuery->whereHas('country', function ($q) use ($countryName) {
                $q->where('name', 'like', "%$countryName%");
            });
        }

        // 5. Get results
        $results = $dbQuery->latest()->get();

        // 6. QUALITY CHECK (IMPORTANT)
        if ($results->count() >= 5) {
            return response()->json([
                'source' => 'database',
                'count' => $results->count(),
                'data' => $results
            ]);
        }

        // 7. NOT ENOUGH → FETCH FROM WEB
        app(FetchOpportunityService::class)->run();

        // 8. SEARCH AGAIN
        $results = $dbQuery->latest()->get();

        return response()->json([
            'source' => 'mixed',
            'count' => $results->count(),
            'data' => $results
        ]);
    }
}