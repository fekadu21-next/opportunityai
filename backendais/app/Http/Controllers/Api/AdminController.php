<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Skill;
use App\Models\Profile;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function stats(Request $request)
    {
        $studentsRegistered = User::whereHas('role', function($q) {
            $q->where('name', 'User');
        })->count();

        $totalSkills = Skill::count();

        $profilesCompleted = Profile::whereNotNull('university')
            ->whereNotNull('degree')
            ->count();

        $recentRegistrations = User::whereHas('role', function($q) {
            $q->where('name', 'User');
        })
        ->orderBy('created_at', 'desc')
        ->take(5)
        ->get();

        return response()->json([
            'students_registered' => $studentsRegistered,
            'total_skills' => $totalSkills,
            'profiles_completed' => $profilesCompleted,
            'recent_registrations' => UserResource::collection($recentRegistrations)
        ]);
    }

    public function users(Request $request)
    {
        $users = User::whereHas('role', function($q) {
            $q->where('name', 'User');
        })
        ->with(['profile.country', 'userSkills.skill'])
        ->orderBy('created_at', 'desc')
        ->get();

        return UserResource::collection($users);
    }
}
