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
        Schema::create('opportunities', function (Blueprint $table) {
    $table->id();

    // 🔗 FOREIGN KEYS
    $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
    $table->foreignId('category_id')->constrained()->cascadeOnDelete();
    $table->foreignId('country_id')->constrained()->cascadeOnDelete();

    // 🧠 MAIN DATA
    $table->string('title');
    $table->longText('description')->nullable();
    $table->longText('requirements')->nullable();

    $table->string('funding')->nullable();
    $table->string('salary')->nullable();

    $table->date('deadline')->nullable();

    $table->string('official_url')->nullable();
    $table->string('source_url')->unique(); // VERY IMPORTANT

    $table->string('image')->nullable();

    $table->text('ai_summary')->nullable();

    $table->enum('status', ['active', 'expired', 'draft'])->default('active');

    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('opportunities');
    }
};
