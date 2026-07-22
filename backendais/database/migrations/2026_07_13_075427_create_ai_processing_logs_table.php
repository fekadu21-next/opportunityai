<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('ai_processing_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('search_result_id')->constrained()->cascadeOnDelete();
            $table->string('processing_status')->default('pending');
            $table->integer('confidence')->nullable();
            $table->integer('tokens_used')->nullable();
            $table->decimal('processing_time', 8, 2)->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('ai_processing_logs');
    }
};