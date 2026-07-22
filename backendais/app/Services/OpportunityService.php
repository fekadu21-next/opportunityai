<?php

namespace App\Services;

use App\Models\Opportunity;
use App\Models\Organization;
use App\Models\Category;
use App\Models\Country;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class OpportunityService
{
    public function save(array $data, string $url): void
    {
        // ✅ 1. Validate
        if (empty($data) || empty($data['title'])) {
            return;
        }

        // ✅ 2. Prevent duplicate
        if (Opportunity::where('source_url', $url)->exists()) {
            return;
        }

        // ✅ 3. Organization
        $org = Organization::firstOrCreate(
            ['name' => $data['organization'] ?? 'Unknown'],
            [
                'type' => 'Company',
                'verified' => false,
            ]
        );

        // ✅ 4. Category
        $categoryName = $this->normalizeCategory($data['category'] ?? 'Scholarship');

        $category = Category::firstOrCreate(
            ['name' => $categoryName],
            [
                'slug' => Str::slug($categoryName),
                'is_active' => true,
            ]
        );

        // ✅ 5. Country (SMART DB MATCH - NO HARDCODE)
        $country = $this->findCountry($data['country'] ?? null);

        // ✅ 6. Deadline
        $deadline = null;
        try {
            if (!empty($data['deadline'])) {
                $deadline = Carbon::parse($data['deadline']);
            }
        } catch (\Exception $e) {
            $deadline = null;
        }

        // ✅ 7. Save Opportunity
        Opportunity::create([
            'organization_id' => $org->id,
            'category_id'     => $category->id,
            'country_id'      => $country?->id,

            'title'           => $data['title'],
            'description'     => $data['description'] ?? null,
            'requirements'    => $data['requirements'] ?? null,

            'funding'         => $data['funding'] ?? null,
            'salary'          => $data['salary'] ?? null,

            'deadline'        => $deadline,

            'official_url'    => $data['official_url'] ?? null,
            'source_url'      => $url,
            'apply_url'       => $data['apply_url'] ?? null,

            'image'           => $data['image'] ?? null,
            'ai_summary'      => $data['description'] ?? null,

            'status'          => 'active',

            'degree'          => $data['degree'] ?? null,
            'study_field'     => $data['study_field'] ?? null,
            'eligibility'     => $data['eligibility'] ?? null,
            'benefits'        => $data['benefits'] ?? null,
            'location_type'   => $data['location_type'] ?? null,

            'tags'            => $data['tags'] ?? [],
        ]);
    }

    // ✅ ONLY 3 categories
    private function normalizeCategory($category)
    {
        $category = strtolower($category);

        if (str_contains($category, 'intern')) {
            return 'Internship';
        }

        if (str_contains($category, 'job')) {
            return 'Job';
        }

        return 'Scholarship';
    }

    // ✅ SMART COUNTRY MATCHING (NO HARDCODE)
    private function findCountry(?string $input)
    {
        if (empty($input)) {
            return null;
        }

        $input = strtolower(trim($input));

        // 🔹 1. Exact name match
        $country = Country::whereRaw('LOWER(name) = ?', [$input])->first();
        if ($country) return $country;

        // 🔹 2. Match by code (US, GB, IN)
        $country = Country::whereRaw('LOWER(code) = ?', [$input])->first();
        if ($country) return $country;

        // 🔹 3. Partial match (United → United States)
        $country = Country::whereRaw('LOWER(name) LIKE ?', ["%{$input}%"])->first();
        if ($country) return $country;

        // 🔹 4. Common aliases (VERY SMALL, NOT HARDCODE DB)
        $aliases = [
            'usa' => 'United States',
            'us'  => 'United States',
            'uk'  => 'United Kingdom',
            'uae' => 'United Arab Emirates',
        ];

        if (isset($aliases[$input])) {
            return Country::where('name', $aliases[$input])->first();
        }

        // ❌ Not found
        Log::warning("Country not matched: " . $input);

        return null;
    }
}