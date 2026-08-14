<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\ProfileResource;
use Illuminate\Http\Request;
use App\Jobs\GenerateRecommendationsForUserJob;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $profile = $request->user()->profile()->with(['country', 'user'])->firstOrCreate(
            ['user_id' => $request->user()->id]
        );

        return new ProfileResource($profile);
    }

    public function update(UpdateProfileRequest $request)
    {
        $profile = $request->user()->profile()->firstOrCreate(
            ['user_id' => $request->user()->id]
        );

        $profile->update($request->validated());

        // Dispatch job to update recommendations based on new profile
        GenerateRecommendationsForUserJob::dispatch($request->user());

        return response()->json([
            'message' => 'Profile updated successfully',
            'profile' => new ProfileResource($profile->load(['country', 'user'])),
        ]);
    }
}
