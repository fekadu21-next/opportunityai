<?php

namespace App\Helpers;

use App\Services\CountryService;

class ExtractionHelper
{
    public static function detectFunding(?string $text): ?string
    {
        if (empty($text)) return null;
        
        $text = strtolower($text);
        
        if (str_contains($text, 'fully funded') || str_contains($text, 'full scholarship')) {
            return 'Fully Funded';
        }
        if (str_contains($text, 'partial') || str_contains($text, 'partially funded')) {
            return 'Partial';
        }
        if (str_contains($text, 'unpaid') || str_contains($text, 'volunteer')) {
            return 'Unpaid';
        }
        if (str_contains($text, 'paid') || str_contains($text, 'salary') || str_contains($text, 'stipend')) {
            return 'Paid';
        }
        
        return null;
    }

    public static function detectStudyField(?string $text): ?string
    {
        if (empty($text)) return null;
        
        $fields = [
            'Computer Science', 'Engineering', 'Business', 'Medicine', 'Law', 'Arts',
            'Science', 'Mathematics', 'Education', 'Social Science'
        ];
        
        foreach ($fields as $field) {
            if (stripos($text, $field) !== false) {
                return $field;
            }
        }
        
        return null;
    }

    public static function detectDegree(?string $text): ?string
    {
        if (empty($text)) return null;
        
        $text = strtolower($text);
        
        if (str_contains($text, 'phd') || str_contains($text, 'doctoral') || str_contains($text, 'doctorate')) {
            return 'PhD';
        }
        if (str_contains($text, 'master') || str_contains($text, 'ms ') || str_contains($text, 'msc')) {
            return 'Master';
        }
        if (str_contains($text, 'bachelor') || str_contains($text, 'undergrad') || str_contains($text, 'bs ') || str_contains($text, 'bsc')) {
            return 'Bachelor';
        }
        if (str_contains($text, 'diploma')) {
            return 'Diploma';
        }
        if (str_contains($text, 'certificate')) {
            return 'Certificate';
        }
        
        return null;
    }
    
    public static function extractCountryFromLocation(?string $location, CountryService $countryService): ?int
    {
        if (empty($location)) return null;
        
        // Attempt to parse out the country if format is like "City, Country"
        $parts = explode(',', $location);
        $potentialCountry = trim(end($parts));
        
        $id = $countryService->resolveCountryId($potentialCountry);
        if ($id) {
            return $id;
        }
        
        // Fallback: test the entire string
        return $countryService->resolveCountryId($location);
    }

    public static function refineCategory(?string $currentType, ?string $title): string
    {
        $type = $currentType ? ucfirst(strtolower($currentType)) : 'Job';
        if (empty($title)) {
            return $type;
        }

        $titleLower = strtolower($title);
        if (preg_match('/\b(intern|internship|trainee|apprentice)\b/i', $titleLower)) {
            return 'Internship';
        }
        if (preg_match('/\b(scholarship|fellowship|grant|bursary)\b/i', $titleLower)) {
            return 'Scholarship';
        }
        if (preg_match('/\b(train|training|bootcamp|workshop|course)\b/i', $titleLower)) {
            return 'Training';
        }
        if (preg_match('/\b(competition|contest|hackathon|challenge|olympiad)\b/i', $titleLower)) {
            return 'Competition';
        }
        if (preg_match('/\b(developer|engineer|job|jobs|manager|lead|architect|consultant|analyst|specialist)\b/i', $titleLower) && $type === 'Internship') {
            return 'Job';
        }

        return $type;
    }
}
