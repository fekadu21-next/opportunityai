<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $validated = $request->validated();
        // If role_id isn't provided, assign the default 'User' role if it exists
        if (!isset($validated['role_id'])) {
            $userRole = Role::where('name', 'User')->first();
            if ($userRole) {
                $validated['role_id'] = $userRole->id;
            }
        }
        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);
        if (!$user->profile) {
            $user->profile()->create();
        }
        $user->load(['role', 'profile']);
        $token = $user->createToken('auth_token')->plainTextToken;

        try {
            $user->sendEmailVerificationNotification();
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Failed sending verification email: ' . $e->getMessage());
        }

        return response()->json([
            'message' => 'User registered successfully. Please verify your email.',
            'user' => new UserResource($user),
            'token' => $token,
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::where('email', $request->email)->with('role')->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => new UserResource($user),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user()->load('role');
        return new UserResource($user);
    }
}
