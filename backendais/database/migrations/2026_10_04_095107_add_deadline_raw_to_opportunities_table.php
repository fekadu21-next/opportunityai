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
        Schema::table('opportunities', function (Blueprint $table) {
            // Store the original deadline text as extracted from the page
            // This allows us to re-parse if validation logic changes
            $table->string('deadline_raw')->nullable()->after('deadline');

            // Store the reason why deadline is unavailable/unvalidated
            // This helps with debugging and better UI messaging
            $table->string('deadline_status_reason')->nullable()->after('deadline_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('opportunities', function (Blueprint $table) {
            $table->dropColumn(['deadline_raw', 'deadline_status_reason']);
        });
    }
};
