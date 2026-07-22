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

        $payload = $this->searchService->search($queryStr, $contextCategory, $contextType);

        return response()->json($payload);
    }
}
