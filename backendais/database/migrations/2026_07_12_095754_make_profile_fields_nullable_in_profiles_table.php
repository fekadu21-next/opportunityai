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
            $table->unsignedBigInteger('country_id')->nullable()->change();
            $table->string('university', 255)->nullable()->change();
            $table->string('degree', 100)->nullable()->change();
            $table->string('field_of_study', 150)->nullable()->change();
            $table->decimal('gpa', 3, 2)->nullable()->change();
            $table->integer('graduation_year')->nullable()->change();
            $table->string('english_level', 30)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->unsignedBigInteger('country_id')->nullable(false)->change();
            $table->string('university', 255)->nullable(false)->change();
            $table->string('degree', 100)->nullable(false)->change();
            $table->string('field_of_study', 150)->nullable(false)->change();
            $table->decimal('gpa', 3, 2)->nullable(false)->change();
            $table->integer('graduation_year')->nullable(false)->change();
            $table->string('english_level', 30)->nullable(false)->change();
        });
    }
};
