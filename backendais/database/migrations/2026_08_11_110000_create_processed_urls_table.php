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
        Schema::create('processed_urls', function (Blueprint $table) {
            $table->id();
            $table->string('url')->unique();
            $table->string('canonical_url')->nullable();
            $table->enum('status', ['processed', 'failed', 'skipped', 'pending'])->default('pending');
            $table->string('result_type')->nullable();
            $table->string('failure_reason')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('processed_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('processed_urls');
    }
};
