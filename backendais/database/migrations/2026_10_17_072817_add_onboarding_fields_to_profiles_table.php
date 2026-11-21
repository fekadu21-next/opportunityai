<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->string('current_status')->nullable();
            $table->string('skill_level')->nullable();
            $table->json('career_interests')->nullable();
            $table->json('interest_tags')->nullable();
            $table->json('preferred_opportunity_types')->nullable();
            $table->string('work_arrangement')->nullable();
            $table->json('preferred_regions')->nullable();
            $table->string('funding_preference')->nullable();
            $table->string('experience_level')->nullable();
            $table->string('start_timeline')->nullable();
            $table->string('weekly_hours')->nullable();
            $table->boolean('onboarding_completed')->default(false);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropColumn([
                'current_status',
                'skill_level',
                'career_interests',
                'interest_tags',
                'preferred_opportunity_types',
                'work_arrangement',
                'preferred_regions',
                'funding_preference',
                'experience_level',
                'start_timeline',
                'weekly_hours',
                'onboarding_completed',
            ]);
        });
    }
};
