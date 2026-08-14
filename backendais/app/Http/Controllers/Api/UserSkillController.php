<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserSkill\StoreUserSkillRequest;
use App\Http\Requests\UserSkill\UpdateUserSkillRequest;
use App\Http\Resources\UserSkillResource;
use App\Models\UserSkill;
use Illuminate\Http\Request;
use App\Jobs\GenerateRecommendationsForUserJob;

class UserSkillController extends Controller
{
    public function index(Request $request)
    {
        $userSkills = $request->user()->userSkills()->with('skill')->get();
        return UserSkillResource::collection($userSkills);
    }

    public function store(StoreUserSkillRequest $request)
    {
        $validated = $request->validated();
        
        $exists = $request->user()->userSkills()->where('skill_id', $validated['skill_id'])->exists();
        if ($exists) {
            return response()->json(['message' => 'Skill already assigned to your profile.'], 400);
        }

        $userSkill = $request->user()->userSkills()->create($validated);

        GenerateRecommendationsForUserJob::dispatch($request->user());

        return response()->json([
            'message' => 'Skill added to profile successfully',
            'user_skill' => new UserSkillResource($userSkill->load('skill')),
        ], 201);
    }

    public function update(UpdateUserSkillRequest $request, UserSkill $userSkill)
    {
        if ($userSkill->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized action.'], 403);
        }

        $userSkill->update($request->validated());

        GenerateRecommendationsForUserJob::dispatch($request->user());

        return response()->json([
            'message' => 'Skill updated successfully',
            'user_skill' => new UserSkillResource($userSkill->load('skill')),
        ]);
    }

    public function destroy(Request $request, UserSkill $userSkill)
    {
        if ($userSkill->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized action.'], 403);
        }

        $userSkill->delete();

        GenerateRecommendationsForUserJob::dispatch($request->user());

        return response()->json([
            'message' => 'Skill removed successfully'
        ]);
    }
}
