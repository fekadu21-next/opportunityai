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
            $table->foreignId('field_of_study_id')->nullable()->constrained('field_of_studies')->nullOnDelete();
            $table->integer('years_of_experience')->nullable();
            $table->json('certifications')->nullable();
            $table->json('portfolio_urls')->nullable();
            $table->json('languages')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropForeign(['field_of_study_id']);
            $table->dropColumn([
                'field_of_study_id',
                'years_of_experience',
                'certifications',
                'portfolio_urls',
                'languages'
            ]);
        });
    }
};
