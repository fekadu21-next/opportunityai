<?php

namespace App\Services;

use App\Models\Opportunity;

class OpportunityEmbeddingTextBuilder
{
    /**
     * Build semantic text representation from an opportunity
     */
    public function buildFromOpportunity(Opportunity $opportunity): string
    {
        $parts = [];

        // Title (most important)
        if (!empty($opportunity->title)) {
            $parts[] = "Title: " . $opportunity->title;
        }

        // Description
        if (!empty($opportunity->description)) {
            $parts[] = "Description: " . $this->cleanText($opportunity->description);
        }

        // Requirements
        if (!empty($opportunity->requirements)) {
            $parts[] = "Requirements: " . $this->cleanText($opportunity->requirements);
        }

        // Opportunity Type
        if (!empty($opportunity->opportunity_type)) {
            $parts[] = "Opportunity Type: " . $opportunity->opportunity_type;
        }

        // Study Field
        if (!empty($opportunity->study_field)) {
            $parts[] = "Field: " . $opportunity->study_field;
        }

        // Study Level/Degree
        if (!empty($opportunity->study_level)) {
            $parts[] = "Study Level: " . $opportunity->study_level;
        } elseif (!empty($opportunity->degree)) {
            $parts[] = "Degree: " . $opportunity->degree;
        }

        if (!empty($opportunity->location_type)) {
            $parts[] = "Location Type: " . $opportunity->location_type;
        }

        if ($opportunity->country && !empty($opportunity->country->name)) {
            $parts[] = "Location: " . $opportunity->country->name;
        }

        // Eligibility
        if (!empty($opportunity->eligibility)) {
            $parts[] = "Eligibility: " . $this->cleanText($opportunity->eligibility);
        }

        // Benefits (for semantic understanding of what's offered)
        if (!empty($opportunity->benefits)) {
            $parts[] = "Benefits: " . $this->cleanText($opportunity->benefits);
        }

        // Funding (for scholarships)
        if (!empty($opportunity->funding)) {
            $parts[] = "Funding: " . $opportunity->funding;
        }

        // Organization name (can be semantically relevant)
        if ($opportunity->organization && !empty($opportunity->organization->name)) {
            $parts[] = "Organization: " . $opportunity->organization->name;
        }

        // Category
        if ($opportunity->category && !empty($opportunity->category->name)) {
            $parts[] = "Category: " . $opportunity->category->name;
        }

        return implode("\n\n", $parts);
    }

    /**
     * Build semantic text from opportunity data array
     */
    public function buildFromArray(array $data): string
    {
        $parts = [];

        // Title
        if (!empty($data['title'])) {
            $parts[] = "Title: " . $data['title'];
        }

        // Description
        if (!empty($data['description'])) {
            $parts[] = "Description: " . $this->cleanText($data['description']);
        }

        // Requirements
        if (!empty($data['requirements'])) {
            $parts[] = "Requirements: " . $this->cleanText($data['requirements']);
        }

        // Opportunity Type
        if (!empty($data['opportunity_type'])) {
            $parts[] = "Opportunity Type: " . $data['opportunity_type'];
        }

        // Study Field
        if (!empty($data['field']) || !empty($data['study_field'])) {
            $field = $data['field'] ?? $data['study_field'];
            $parts[] = "Field: " . $field;
        }

        // Study Level/Degree
        if (!empty($data['study_level'])) {
            $parts[] = "Study Level: " . $data['study_level'];
        } elseif (!empty($data['degree'])) {
            $parts[] = "Degree: " . $data['degree'];
        }

        // Location Type
        if (!empty($data['location_type'])) {
            $parts[] = "Location Type: " . $data['location_type'];
        }

        // Eligibility
        if (!empty($data['eligibility'])) {
            $parts[] = "Eligibility: " . $this->cleanText($data['eligibility']);
        }

        // Eligibility Requirements
        if (!empty($data['eligibility_requirements'])) {
            $parts[] = "Eligibility Requirements: " . $this->cleanText($data['eligibility_requirements']);
        }

        // Benefits
        if (!empty($data['benefits'])) {
            $parts[] = "Benefits: " . $this->cleanText($data['benefits']);
        }

        // Funding
        if (!empty($data['funding'])) {
            $parts[] = "Funding: " . $data['funding'];
        }

        // Organization
        if (!empty($data['organization'])) {
            $parts[] = "Organization: " . $data['organization'];
        }

        return implode("\n\n", $parts);
    }

    /**
     * Clean text by removing excessive whitespace and HTML
     */
    protected function cleanText(string $text): string
    {
        // Remove HTML tags
        $text = strip_tags($text);
        
        // Normalize whitespace
        $text = preg_replace('/\s+/', ' ', $text);
        
        // Trim
        $text = trim($text);
        
        // Limit length to avoid token limits
        if (strlen($text) > 2000) {
            $text = substr($text, 0, 2000);
        }
        
        return $text;
    }

    /**
     * Build semantic text for a search query
     */
    public function buildFromQuery(string $query): string
    {
        // For queries, we want to keep them simple and focused
        // The NLP service already extracts structured filters
        return trim($query);
    }
}