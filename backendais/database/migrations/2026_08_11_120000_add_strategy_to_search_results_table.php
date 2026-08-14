<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('search_results', function (Blueprint $table) {
            // Which discovery strategy produced this candidate (web/global/africa/ethiopia/field/trusted_source)
            $table->string('strategy')->default('web')->after('url');
            // Trusted source that produced this candidate, when applicable
            $table->unsignedBigInteger('source_id')->nullable()->after('strategy');
        });
    }

    public function down(): void
    {
        Schema::table('search_results', function (Blueprint $table) {
            $table->dropColumn(['strategy', 'source_id']);
        });
    }
};
