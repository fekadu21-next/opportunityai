<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('recommendations', function (Blueprint $table) {

            // Change integer score to decimal score
            $table->float('match_score')
                ->default(0)
                ->change();


            // ==============================
            // MATCH BREAKDOWN SCORES
            // ==============================

            // Country preference weight = 15%
            $table->float('preferred_country_score')
                ->default(0)
                ->after('match_score');


            // Study field matching
            $table->float('field_score')
                ->default(0);


            // Degree matching
            $table->float('degree_score')
                ->default(0);


            // GPA matching
            $table->float('gpa_score')
                ->default(0);


            // User skills matching
            $table->float('skills_score')
                ->default(0);


            // Other future factors
            $table->float('other_score')
                ->default(0);



            // ==============================
            // EXPLANATION DATA
            // ==============================

            // Example:
            // {
            // "field":"Computer Science",
            // "country":"Germany"
            // }
            $table->json('matched_fields')
                ->nullable();



            // ==============================
            // USER BEHAVIOR TRACKING
            // ==============================

            $table->boolean('viewed')
                ->default(false);

            $table->boolean('clicked')
                ->default(false);

            $table->boolean('applied')
                ->default(false);



            // Prevent same user getting duplicate recommendation
            $table->unique([
                'user_id',
                'opportunity_id'
            ]);

        });
    }


    public function down(): void
    {
        Schema::table('recommendations', function (Blueprint $table) {

            $table->dropColumn([

                'preferred_country_score',

                'field_score',

                'degree_score',

                'gpa_score',

                'skills_score',

                'other_score',

                'matched_fields',

                'viewed',

                'clicked',

                'applied',

            ]);


            $table->dropUnique([
                'user_id',
                'opportunity_id'
            ]);

        });
    }
};