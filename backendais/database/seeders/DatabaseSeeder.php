<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\Country;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Database\Seeders\CountrySeeder;
class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
   public function run(): void
{
    // Create roles
    $adminRole = Role::firstOrCreate(['name' => 'Admin']);
    $userRole = Role::firstOrCreate(['name' => 'User']);

    // Create admin
    User::updateOrCreate(
        ['email' => 'admin@gmail.com'],
        [
            'name' => 'System Admin',
            'password' => Hash::make('12345678'),
            'role_id' => $adminRole->id,
        ]
    );

    // ✅ ADD THIS LINE
    $this->call(CountrySeeder::class);
    $this->call(CategoryOpportunitySeeder::class);
    $this->call(SkillAndFieldOfStudySeeder::class);
    $this->call(TrustedSourceSeeder::class);
}
}
