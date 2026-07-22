<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();

            // Category name (Scholarship, Internship, Job)
            $table->string('name')->unique();

            // Optional slug (for URL like /category/scholarship)
            $table->string('slug')->unique();

            // Optional description
            $table->text('description')->nullable();

            // Status (active/inactive)
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};