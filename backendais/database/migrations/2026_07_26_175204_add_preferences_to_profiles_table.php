<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('profiles', function (Blueprint $table) {

            // Store multiple country IDs as JSON
            $table->json('preferred_countries')->nullable();

            // Counters
            $table->unsignedInteger('saved_opportunities_count')->default(0);
            $table->unsignedInteger('applied_opportunities_count')->default(0);

        });
    }

    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {

            $table->dropColumn([
                'preferred_countries',
                'saved_opportunities_count',
                'applied_opportunities_count'
            ]);

        });
    }
};