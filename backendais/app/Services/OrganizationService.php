<?php

namespace App\Services;

use App\Models\Organization;

class OrganizationService
{
    protected array $noiseWords = [
        'apply now', 'click here', 'learn more', 'read more', 'visit website', 
        'official website', 'apply', 'register now', 'unknown', 'unknown organization'
    ];

    public function resolveOrganizationId(?string $name): ?int
    {
        $cleanName = $this->cleanName($name);
        
        if (empty($cleanName)) {
            return null;
        }

        $organization = Organization::firstOrCreate(
            ['name' => $cleanName],
            ['type' => 'Company']
        );

        return $organization->id;
    }

    protected function cleanName(?string $name): ?string
    {
        if (empty($name)) {
            return null;
        }

        $name = trim($name);
        $lowerName = strtolower($name);

        foreach ($this->noiseWords as $noise) {
            // If the name is exactly a noise word, or contains it and is very short, reject it
            if ($lowerName === $noise || (str_contains($lowerName, $noise) && strlen($name) < 20)) {
                return null;
            }
        }

        // Remove trailing or leading junk characters
        $name = rtrim($name, '.,- :|');
        $name = ltrim($name, '.,- :|');

        // Basic normalizations
        $mappings = [
            'MIT' => 'Massachusetts Institute of Technology',
            'Google Inc' => 'Google',
            'Google Inc.' => 'Google',
            'Microsoft Corporation' => 'Microsoft',
        ];

        return $mappings[$name] ?? $name;
    }
}
