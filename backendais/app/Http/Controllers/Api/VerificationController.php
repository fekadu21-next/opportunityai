<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;

class VerificationController extends Controller
{
    /**
     * Resend verification email notification.
     */
    public function send(Request $request)
    {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return response()->json([
                'message' => 'Email address is already verified.',
                'verified' => true,
            ]);
        }

        $user->sendEmailVerificationNotification();

        return response()->json([
            'message' => 'Verification link sent to your email address.',
            'verified' => false,
        ]);
    }

    /**
     * Mark the authenticated/specified user's email as verified.
     */
    public function verify(Request $request, $id, $hash)
    {
        $user = User::findOrFail($id);

        if (!hash_equals((string) $hash, sha1($user->getEmailForVerification()))) {
            if ($request->wantsJson()) {
                return response()->json(['message' => 'Invalid verification link.'], 403);
            }
            return redirect('http://localhost:5173/verify-email?status=invalid');
        }

        if (!$request->hasValidSignature()) {
            if ($request->wantsJson()) {
                return response()->json(['message' => 'Verification link has expired or is invalid.'], 403);
            }
            return redirect('http://localhost:5173/verify-email?status=expired');
        }

        if (!$user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
            event(new Verified($user));
        }

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Email verified successfully!',
                'verified' => true,
            ]);
        }

        return redirect('http://localhost:5173/verify-email?status=verified');
    }

    /**
     * Change user email address during verification.
     */
    public function changeEmail(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
        ]);

        $user->email = $request->email;
        $user->email_verified_at = null;
        $user->save();

        // Send new verification notification to the updated email address
        $user->sendEmailVerificationNotification();

        return response()->json([
            'message' => 'Email address updated successfully. Verification link sent.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'email_verified' => false,
            ],
        ]);
    }

    /**
     * Check verification status.
     */
    public function status(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'verified' => $user->hasVerifiedEmail(),
            'email' => $user->email,
            'email_verified_at' => $user->email_verified_at,
        ]);
    }

    /**
     * Quick verify for local development / testing environments.
     */
    public function quickVerify(Request $request)
    {
        if (config('app.env') !== 'local') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $user = $request->user();
        if (!$user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
            event(new Verified($user));
        }

        return response()->json([
            'message' => 'Email verified successfully via instant verification.',
            'verified' => true,
        ]);
    }
}
