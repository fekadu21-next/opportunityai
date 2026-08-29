<?php

namespace App\Services;

use App\Models\Country;
use Illuminate\Support\Facades\DB;

class CountryService
{
    protected array $mappings = [
        'usa' => 'United States',
        'united states of america' => 'United States',
        'us' => 'United States',
        'uk' => 'United Kingdom',
        'great britain' => 'United Kingdom',
        'uae' => 'United Arab Emirates',
        'korea' => 'South Korea',
        'republic of korea' => 'South Korea',
    ];

    /**
     * Finds a matching country in the seeded database and returns its ID.
     * Returns null if no match is found.
     */
    public function resolveCountryId(?string $name): ?int
    {
        if (empty($name) || strtolower(trim($name)) === 'worldwide' || strtolower(trim($name)) === 'international') {
            return null;
        }

        $cleanName = trim(strtolower($name));
        $mappedName = $this->mappings[$cleanName] ?? trim($name);

        // Exact match
        $country = Country::where('name', $this->likeOperator(), $mappedName)->first();
        if ($country) {
            return $country->id;
        }

       // Fuzzy match
// Example:
// Input: "Berlin, Germany"
// Database: "Germany"
// Input: "New York, United States"
// Database: "United States"

$country = Country::all()->first(function ($country) use ($mappedName) {

    return stripos($mappedName, $country->name) !== false;
});

if ($country) {
    return $country->id;
}

        return null;
    }

    protected function likeOperator(): string
    {
        return DB::connection()->getDriverName() === 'pgsql' ? 'ILIKE' : 'like';
    }
}
