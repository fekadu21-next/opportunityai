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

    public function syncBulk(Request $request)
    {
        $request->validate([
            'skills' => ['required', 'array', 'min:1'],
            'proficiency_level' => ['nullable', 'string', 'in:Beginner,Intermediate,Advanced'],
            'career_interests' => ['nullable', 'array'],
            'interest_tags' => ['nullable', 'array'],
        ]);

        $user = $request->user();
        $proficiency = $request->input('proficiency_level', 'Intermediate');

        // Delete previous associations
        $user->userSkills()->delete();

        foreach ($request->input('skills') as $skillItem) {
            $name = is_array($skillItem) ? ($skillItem['name'] ?? '') : (string)$skillItem;
            $name = trim($name);
            if (empty($name)) continue;

            $skill = \App\Models\Skill::firstOrCreate(
                ['name' => $name],
                [
                    'category' => is_array($skillItem) ? ($skillItem['category'] ?? 'General') : 'General',
                    'is_active' => true,
                    'created_by' => $user->id,
                ]
            );

            $user->userSkills()->create([
                'skill_id' => $skill->id,
                'proficiency_level' => $proficiency,
                'verified' => false,
            ]);
        }

        // Update profile
        $profile = $user->profile ?? $user->profile()->create();
        $profileUpdates = ['skill_level' => $proficiency];
        if ($request->has('career_interests')) {
            $profileUpdates['career_interests'] = $request->input('career_interests');
        }
        if ($request->has('interest_tags')) {
            $profileUpdates['interest_tags'] = $request->input('interest_tags');
        }
        $profile->update($profileUpdates);

        \App\Jobs\GenerateRecommendationsForUserJob::dispatch($user);

        return response()->json([
            'message' => 'Skills and interests synced successfully',
            'user_skills' => \App\Http\Resources\UserSkillResource::collection($user->userSkills()->with('skill')->get()),
            'profile' => new \App\Http\Resources\ProfileResource($profile->fresh()),
        ]);
    }
}

