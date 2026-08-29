<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\OpportunitySearchService;
use Illuminate\Http\Request;

class OpportunitySearchController extends Controller
{
    public function __construct(protected OpportunitySearchService $searchService) {}

    public function index(Request $request)
    {
        $queryStr = trim($request->query('q', ''));
        $contextCategory = $request->query('category');
        $contextType = $request->query('type');

        if ($queryStr === '' && empty($contextCategory) && empty($contextType)) {
            return response()->json([
                'source' => 'database',
                'status' => 'ok',
                'count' => 0,
                'data' => [],
            ]);
        }

        $extraFilters = [
            'country_scope' => $request->query('location') ?: $request->query('country'),
            'location_type' => $request->query('remote') !== null
                ? (filter_var($request->query('remote'), FILTER_VALIDATE_BOOLEAN) ? 'Remote' : null)
                : ($request->query('location_type') ?: null),
            'organization' => $request->query('organization'),
            'city' => $request->query('city'),
            'deadline_before' => $request->query('deadline'),
        ];

        $payload = $this->searchService->search($queryStr, $contextCategory, $contextType, 20, $extraFilters);

        return response()->json($payload);
    }
}
