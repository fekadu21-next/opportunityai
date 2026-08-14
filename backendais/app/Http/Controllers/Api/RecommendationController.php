<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\RecommendationService;

class RecommendationController extends Controller
{


public function generate(
Request $request,
RecommendationService $service
)
{


$user=$request->user();



$data=$service->generate($user);



return response()->json([

"message"=>"Recommendations generated",

"data"=>$data

]);


}




public function index(Request $request, RecommendationService $service)
{
    $fetchRecommendations = function() use ($request) {
        return $request->user()
            ->recommendations()
            ->with([
                'opportunity.organization',
                'opportunity.category',
                'opportunity.country'
            ])
            ->latest()
            ->get();
    };

    $recommendations = $fetchRecommendations();

    if ($recommendations->isEmpty()) {
        // Auto-generate if they visit the page with an empty list
        $service->generate($request->user());
        $recommendations = $fetchRecommendations();
    }

    return response()->json($recommendations);
}



public function view($id)
{

$recommendation=
Recommendation::findOrFail($id);


$recommendation->update([
'viewed'=>true
]);


return response()->json($recommendation);

}




}