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

        // 🎓 Academic info
        $table->string('degree')->nullable(); // Bachelor, Master, PhD
        $table->string('study_field')->nullable(); // All Subjects, Engineering

        // 🌍 Eligibility
        $table->string('eligibility')->nullable(); // International Students

        // 💰 Benefits (better than funding text)
        $table->text('benefits')->nullable(); // Fully funded, stipend, etc.

        // 📍 Location type
        $table->enum('location_type', ['onsite', 'remote', 'hybrid'])->nullable();

        // 🔗 Better apply handling
        $table->string('apply_url')->nullable(); // direct apply link

        // 🏷 Tags for search optimization
        $table->json('tags')->nullable(); // ["fully funded", "engineering"]

    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('opportunities', function (Blueprint $table) {
            //
        });
    }
};
