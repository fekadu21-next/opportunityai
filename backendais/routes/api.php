<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\SkillController;
use App\Http\Controllers\Api\UserSkillController;
use App\Http\Controllers\Api\OpportunitySearchController;
use App\Http\Controllers\Api\OpportunityController;
use App\Http\Middleware\CheckRole;
use App\Http\Controllers\Api\RecommendationController;
use App\Http\Controllers\TrustedSourceController;
use App\Http\Controllers\FieldOfStudyController;

use App\Http\Controllers\Api\VerificationController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Email verification public link receiver (signed URL from email)
Route::get('/email/verify/{id}/{hash}', [VerificationController::class, 'verify'])
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');

Route::get('/countries', [CountryController::class, 'index']);
Route::get('/skills', [SkillController::class, 'index']); // Public/User readable
Route::get('/fields-of-study', [FieldOfStudyController::class, 'index']); // Public readable
Route::get('/search', [OpportunitySearchController::class, 'index']); // AI-powered search
Route::get('/opportunities', [OpportunityController::class, 'index']); // Get all dynamic opportunities
Route::get('/opportunities/{opportunity}', [OpportunityController::class, 'show']); // Get single opportunity details
Route::get('/opportunities/{opportunity}/similar', [OpportunityController::class, 'similar']); // Similar opportunities

Route::middleware('auth:sanctum')->group(function(){
    Route::post('/recommendations/generate',[RecommendationController::class,'generate']);
    Route::get('/recommendations',[RecommendationController::class,'index']);
    Route::put('/recommendations/{id}/view',[RecommendationController::class,'view']);
});


// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth & Email Verification
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/email/verification-notification', [VerificationController::class, 'send'])
        ->middleware('throttle:6,1');
    Route::post('/email/change', [VerificationController::class, 'changeEmail'])
        ->middleware('throttle:6,1');
    Route::get('/email/status', [VerificationController::class, 'status']);
    Route::post('/email/quick-verify', [VerificationController::class, 'quickVerify']);

    // Profile
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    // Opportunities Apply
    Route::post('/opportunities/{opportunity}/apply', [OpportunityController::class, 'apply']);

    // User Skills (Authenticated User's Skills)
    Route::get('/user-skills', [UserSkillController::class, 'index']);
    Route::post('/user-skills', [UserSkillController::class, 'store']);
    Route::post('/user-skills/bulk', [UserSkillController::class, 'syncBulk']);
    Route::put('/user-skills/{userSkill}', [UserSkillController::class, 'update']);
    Route::delete('/user-skills/{userSkill}', [UserSkillController::class, 'destroy']);

    // Admin protected routes (Assuming 'Admin' is the required role)
    Route::middleware([CheckRole::class.':Admin'])->group(function () {
        Route::get('/admin/stats', [\App\Http\Controllers\Api\AdminController::class, 'stats']);
        Route::get('/admin/users', [\App\Http\Controllers\Api\AdminController::class, 'users']);
        
        Route::post('/skills', [SkillController::class, 'store']);
        Route::put('/skills/{skill}', [SkillController::class, 'update']);
        Route::delete('/skills/{skill}', [SkillController::class, 'destroy']);

        // Fields of Study
        Route::post('/fields-of-study', [FieldOfStudyController::class, 'store']);
        Route::put('/fields-of-study/{id}', [FieldOfStudyController::class, 'update']);
        Route::delete('/fields-of-study/{id}', [FieldOfStudyController::class, 'destroy']);

        // Trusted Source Management (Admin only)
        Route::get('/admin/trusted-sources', [TrustedSourceController::class, 'index']);
        Route::post('/admin/trusted-sources', [TrustedSourceController::class, 'store']);
        Route::get('/admin/trusted-sources/{id}', [TrustedSourceController::class, 'show']);
        Route::put('/admin/trusted-sources/{id}', [TrustedSourceController::class, 'update']);
        Route::delete('/admin/trusted-sources/{id}', [TrustedSourceController::class, 'destroy']);
        Route::post('/admin/trusted-sources/{id}/deactivate', [TrustedSourceController::class, 'deactivate']);
        Route::post('/admin/trusted-sources/{id}/adjust-trust-score', [TrustedSourceController::class, 'adjustTrustScore']);
        Route::get('/admin/trusted-sources/top-performers', [TrustedSourceController::class, 'topPerformers']);
        Route::get('/admin/trusted-sources/statistics', [TrustedSourceController::class, 'statistics']);
    });
});
