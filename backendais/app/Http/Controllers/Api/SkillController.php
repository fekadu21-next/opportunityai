<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Skill\StoreSkillRequest;
use App\Http\Requests\Skill\UpdateSkillRequest;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    // Public/User access
    public function index(Request $request)
    {
        $query = Skill::query();
        if ($request->query('all') !== 'true') {
            $query->where('is_active', true);
        }
        $skills = $query->orderBy('name')->get();
        return SkillResource::collection($skills);
    }

    // Admin access
    public function store(StoreSkillRequest $request)
    {
        $validated = $request->validated();
        $validated['created_by'] = $request->user()->id;
        
        if (!isset($validated['is_active'])) {
            $validated['is_active'] = true;
        }

        $skill = Skill::create($validated);

        return response()->json([
            'message' => 'Skill created successfully',
            'skill' => new SkillResource($skill),
        ], 201);
    }

    // Admin access
    public function update(UpdateSkillRequest $request, Skill $skill)
    {
        $skill->update($request->validated());

        return response()->json([
            'message' => 'Skill updated successfully',
            'skill' => new SkillResource($skill),
        ]);
    }

    // Admin access
    public function destroy(Skill $skill)
    {
        if ($skill->userSkills()->exists()) {
            return response()->json([
                'message' => 'Cannot delete skill because it is assigned to users. Consider deactivating it instead.'
            ], 400);
        }

        $skill->delete();

        return response()->json([
            'message' => 'Skill deleted successfully'
        ]);
    }
}
