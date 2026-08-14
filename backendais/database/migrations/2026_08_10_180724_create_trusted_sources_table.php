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
        Schema::create('trusted_sources', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Organization name
            $table->string('domain')->unique(); // Domain name (e.g., un.org, daad.de)
            $table->string('url_pattern')->nullable(); // URL pattern for searching (e.g., scholarship, jobs)
            $table->enum('source_type', ['university', 'international_org', 'government', 'ngo', 'company', 'scholarship_org']);
            $table->text('description')->nullable();
            $table->string('country')->nullable(); // Origin country
            $table->integer('trust_score')->default(100); // Trust score (0-100)
            $table->boolean('is_active')->default(true);
            $table->integer('opportunities_found')->default(0); // Count of opportunities found
            $table->timestamp('last_successfully_used')->nullable();
            $table->foreignId('added_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['is_active', 'trust_score']);
            $table->index('source_type');
            $table->index('domain');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trusted_sources');
    }
};
