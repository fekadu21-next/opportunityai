<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('search_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('query_id')->constrained('search_queries')->cascadeOnDelete();
            $table->string('title');
            $table->text('url');
            $table->text('snippet')->nullable();
            $table->boolean('processed')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('search_results');
    }
};