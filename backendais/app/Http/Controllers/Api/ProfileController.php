<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\ProfileResource;
use Illuminate\Http\Request;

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

        return response()->json([
            'message' => 'Profile updated successfully',
            'profile' => new ProfileResource($profile->load(['country', 'user'])),
        ]);
    }
}
