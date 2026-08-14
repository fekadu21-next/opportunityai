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
            // Ethiopian eligibility tracking
            $table->enum('ethiopian_eligibility', ['eligible', 'not_eligible', 'potentially_eligible', 'unknown'])->default('unknown')->after('eligibility');
            $table->text('eligibility_reasoning')->nullable()->after('ethiopian_eligibility');
            $table->json('eligible_countries')->nullable()->after('eligibility_reasoning');

            // Official source verification
            $table->enum('source_verification_status', ['verified', 'trusted', 'needs_verification', 'suspicious'])->default('needs_verification')->after('official_url');
            $table->string('source_verification_reason')->nullable()->after('source_verification_status');

            // Application URL verification
            $table->boolean('application_url_verified')->default(false)->after('apply_url');
            $table->string('application_domain')->nullable()->after('application_url_verified');
            $table->text('application_verification_reason')->nullable()->after('application_domain');
            $table->timestamp('application_checked_at')->nullable()->after('application_verification_reason');

            // Enhanced deadline tracking
            $table->enum('deadline_status', ['active', 'expired', 'unavailable', 'suspicious'])->default('active')->after('deadline');
            $table->timestamp('last_checked_at')->nullable()->after('deadline_status');

            // Deduplication fields
            $table->string('canonical_url')->nullable()->after('source_url');
            $table->string('normalized_title')->nullable()->after('title');

            // Trust scoring (replaces legacy fraud_score which was never created)
            $table->integer('trust_score')->nullable()->default(0)->after('status');
            $table->enum('verification_status', ['verified', 'trusted', 'needs_verification', 'suspicious'])->default('needs_verification')->after('trust_score');
            $table->json('verification_reasons')->nullable()->after('verification_status');

            // Additional extraction fields
            $table->string('opportunity_type')->nullable()->after('category_id');
            $table->string('study_level')->nullable()->after('degree');
            $table->string('application_method')->nullable()->after('apply_url');
            $table->timestamp('published_at')->nullable()->after('created_at');

            // Indexes for performance
            $table->index(['status', 'deadline_status']);
            $table->index(['trust_score', 'verification_status']);
            $table->index('ethiopian_eligibility');
            $table->index('source_verification_status');
            $table->index('application_url_verified');
            $table->index('canonical_url');
            $table->index('last_checked_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('opportunities', function (Blueprint $table) {
            // Drop new columns
            $table->dropIndex(['status', 'deadline_status']);
            $table->dropIndex(['trust_score', 'verification_status']);
            $table->dropIndex('ethiopian_eligibility');
            $table->dropIndex('source_verification_status');
            $table->dropIndex('application_url_verified');
            $table->dropIndex('canonical_url');
            $table->dropIndex('last_checked_at');

            $table->dropColumn([
                'ethiopian_eligibility',
                'eligibility_reasoning',
                'eligible_countries',
                'source_verification_status',
                'source_verification_reason',
                'application_url_verified',
                'application_domain',
                'application_verification_reason',
                'application_checked_at',
                'deadline_status',
                'last_checked_at',
                'canonical_url',
                'normalized_title',
                'opportunity_type',
                'study_level',
                'application_method',
                'published_at',
                'verification_status',
                'verification_reasons',
                'trust_score',
            ]);
        });
    }
};
