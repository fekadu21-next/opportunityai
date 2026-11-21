<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Opportunity;
use App\Models\Application;
use App\Services\SemanticSearchService;
use Illuminate\Support\Facades\Auth;

class OpportunityController extends Controller
{
    public function __construct(
        private SemanticSearchService $semanticSearchService
    ) {
    }

    public function index(Request $request)
    {
        $category = $request->query('category'); // optional filter
        
        $query = Opportunity::with(['category', 'country', 'organization'])
            ->where('status', 'active')
            ->where('verification_status', '!=', 'suspicious')
            ->where('ethiopian_eligibility', '!=', 'not_eligible')
            ->where(function ($q) {
                $q->whereNull('deadline_status')
                    ->orWhere('deadline_status', '!=', 'expired');
            })
            ->where(function ($q) {
                $q->whereNull('deadline')
                    ->orWhere('deadline', '>=', now()->toDateString());
            })
            ->orderByRaw("CASE WHEN ethiopian_eligibility = 'eligible' THEN 0 WHEN ethiopian_eligibility = 'potentially_eligible' THEN 1 ELSE 2 END")
            ->orderByDesc('trust_score')
            ->orderByDesc('created_at');

        if ($category) {
            $query->whereHas('category', function($q) use ($category) {
                $q->whereRaw('LOWER(name) = ?', [strtolower($category)])
                  ->orWhereRaw('LOWER(slug) = ?', [strtolower($category)]);
            });
        }

        $opportunities = $query->limit(50)->get();

        return response()->json($opportunities);
    }

    public function show(Opportunity $opportunity)
    {
        // Eager load related data
        $opportunity->load(['category', 'country', 'organization']);
        
        return response()->json($opportunity);
    }

    public function apply(Request $request, Opportunity $opportunity)
    {
        $user = Auth::user();

        // Track application in database
        Application::updateOrCreate(
            [
                'user_id' => $user->id,
                'opportunity_id' => $opportunity->id
            ],
            [
                'status' => 'Applied',
                'applied_at' => now(),
            ]
        );

        // Return the source URL to redirect the user
        return response()->json([
            'message' => 'Application tracked successfully',
            'url' => $opportunity->apply_url
                ?? $opportunity->official_url
                ?? $opportunity->source_url,
        ]);
    }

    public function similar(Opportunity $opportunity)
    {
        $similar = $this->semanticSearchService->findSimilar($opportunity, 5);
        
        return response()->json([
            'data' => $similar,
            'count' => $similar->count(),
        ]);
    }
}
