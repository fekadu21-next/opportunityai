<?php

namespace App\Http\Controllers;

use App\Models\TrustedSource;
use App\Services\TrustedSourceService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class TrustedSourceController extends Controller
{
    protected TrustedSourceService $trustedSourceService;

    public function __construct(TrustedSourceService $trustedSourceService)
    {
        $this->trustedSourceService = $trustedSourceService;
    }

    /**
     * Display a listing of trusted sources
     */
    public function index(Request $request): JsonResponse
    {
        $query = TrustedSource::query();

        // Filter by type
        if ($request->has('type')) {
            $query->byType($request->type);
        }

        // Filter by active status
        if ($request->has('active')) {
            if ($request->boolean('active')) {
                $query->active();
            } else {
                $query->where('is_active', false);
            }
        }

        // Filter by minimum trust score
        if ($request->has('min_trust_score')) {
            $query->withTrustScore($request->min_trust_score);
        }

        // Search by name or domain
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('domain', 'like', "%{$search}%");
            });
        }

        $sources = $query->orderByDesc('trust_score')
                        ->orderByDesc('opportunities_found')
                        ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $sources,
        ]);
    }

    /**
     * Store a newly created trusted source
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'domain' => 'required|string|max:255|unique:trusted_sources,domain',
            'url_pattern' => 'nullable|string|max:255',
            'source_type' => 'required|in:university,international_org,government,ngo,company,scholarship_org',
            'description' => 'nullable|string',
            'country' => 'nullable|string|max:100',
            'trust_score' => 'nullable|integer|min:0|max:100',
            'is_active' => 'nullable|boolean',
        ]);

        $validated['added_by'] = Auth::id();

        $source = $this->trustedSourceService->addTrustedSource($validated);

        return response()->json([
            'success' => true,
            'message' => 'Trusted source created successfully',
            'data' => $source,
        ], 201);
    }

    /**
     * Display the specified trusted source
     */
    public function show(string $id): JsonResponse
    {
        $source = TrustedSource::with('addedBy')->find($id);

        if (!$source) {
            return response()->json([
                'success' => false,
                'message' => 'Trusted source not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $source,
        ]);
    }

    /**
     * Update the specified trusted source
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'domain' => 'sometimes|required|string|max:255|unique:trusted_sources,domain,' . $id,
            'url_pattern' => 'nullable|string|max:255',
            'source_type' => 'sometimes|required|in:university,international_org,government,ngo,company,scholarship_org',
            'description' => 'nullable|string',
            'country' => 'nullable|string|max:100',
            'trust_score' => 'nullable|integer|min:0|max:100',
            'is_active' => 'nullable|boolean',
        ]);

        $source = $this->trustedSourceService->updateTrustedSource($id, $validated);

        if (!$source) {
            return response()->json([
                'success' => false,
                'message' => 'Trusted source not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Trusted source updated successfully',
            'data' => $source,
        ]);
    }

    /**
     * Remove the specified trusted source
     */
    public function destroy(string $id): JsonResponse
    {
        $source = TrustedSource::find($id);

        if (!$source) {
            return response()->json([
                'success' => false,
                'message' => 'Trusted source not found',
            ], 404);
        }

        $source->delete();

        return response()->json([
            'success' => true,
            'message' => 'Trusted source deleted successfully',
        ]);
    }

    /**
     * Deactivate a trusted source (soft delete alternative)
     */
    public function deactivate(string $id): JsonResponse
    {
        $success = $this->trustedSourceService->deactivateTrustedSource($id);

        if (!$success) {
            return response()->json([
                'success' => false,
                'message' => 'Trusted source not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Trusted source deactivated successfully',
        ]);
    }

    /**
     * Adjust trust score for a source
     */
    public function adjustTrustScore(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'adjustment' => 'required|integer|min:-20|max:20',
        ]);

        $this->trustedSourceService->adjustTrustScore($id, $validated['adjustment']);

        return response()->json([
            'success' => true,
            'message' => 'Trust score adjusted successfully',
        ]);
    }

    /**
     * Get top performing trusted sources
     */
    public function topPerformers(Request $request): JsonResponse
    {
        $limit = $request->limit ?? 10;
        $sources = $this->trustedSourceService->getTopPerformingSources($limit);

        return response()->json([
            'success' => true,
            'data' => $sources,
        ]);
    }

    /**
     * Check if a URL is from a trusted source
     */
    public function checkUrl(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'url' => 'required|url',
        ]);

        $trustedSource = $this->trustedSourceService->isUrlFromTrustedSource($validated['url']);
        $trustScore = $this->trustedSourceService->getUrlTrustScore($validated['url']);

        return response()->json([
            'success' => true,
            'data' => [
                'is_trusted' => $trustedSource !== null,
                'trust_score' => $trustScore,
                'source' => $trustedSource,
            ],
        ]);
    }

    /**
     * Get statistics about trusted sources
     */
    public function statistics(): JsonResponse
    {
        $stats = [
            'total_sources' => TrustedSource::count(),
            'active_sources' => TrustedSource::active()->count(),
            'by_type' => [
                'university' => TrustedSource::byType('university')->count(),
                'international_org' => TrustedSource::byType('international_org')->count(),
                'government' => TrustedSource::byType('government')->count(),
                'ngo' => TrustedSource::byType('ngo')->count(),
                'company' => TrustedSource::byType('company')->count(),
                'scholarship_org' => TrustedSource::byType('scholarship_org')->count(),
            ],
            'total_opportunities_found' => TrustedSource::sum('opportunities_found'),
            'average_trust_score' => TrustedSource::avg('trust_score'),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
