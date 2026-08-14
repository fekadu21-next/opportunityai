<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class OpportunityExtractionService
{
    public function __construct(private GeminiService $geminiService)
    {
    }

    /**
     * Extract opportunity data from webpage content using AI.
     *
     * @return array{success:bool, data:?array, classification:string, error:?string}
     */
    public function extract(string $content, string $url): array
    {
        $prompt = $this->buildExtractionPrompt($content, $url);

        try {
            $aiResponse = $this->geminiService->generateJson($prompt, 3000);

            if (!$aiResponse) {
                Log::warning('AI extraction returned null', ['url' => $url]);
                return ['success' => false, 'data' => null, 'classification' => 'error', 'error' => 'AI extraction failed'];
            }

            // Coerce string booleans the model may emit ("true"/"false") so a
            // valid page is not rejected over a serialization quirk.
            $aiResponse = $this->coerceBooleans($aiResponse);

            // Strict schema validation before accepting the result
            $validation = $this->validateExtractedData($aiResponse);
            if (!$validation['valid']) {
                Log::warning('AI extraction validation failed', [
                    'url' => $url,
                    'errors' => $validation['errors'],
                ]);
                return [
                    'success' => false,
                    'data' => $this->sanitize($aiResponse),
                    'classification' => 'invalid',
                    'error' => 'Validation failed: ' . implode(', ', $validation['errors']),
                ];
            }

            $normalized = $this->normalize($aiResponse);

            if (!$this->isOpportunity($normalized)) {
                Log::info('Page classified as non-opportunity', ['url' => $url]);
                return [
                    'success' => false,
                    'data' => $normalized,
                    'classification' => 'non-opportunity',
                    'error' => 'Not an opportunity page',
                ];
            }

            return [
                'success' => true,
                'data' => $normalized,
                'classification' => 'opportunity',
                'error' => null,
            ];
        } catch (\Exception $e) {
            Log::error('AI extraction error', ['url' => $url, 'error' => $e->getMessage()]);
            return ['success' => false, 'data' => null, 'classification' => 'error', 'error' => $e->getMessage()];
        }
    }

    private function buildExtractionPrompt(string $content, string $url): string
    {
        return <<<PROMPT
You are an expert opportunity extraction system. Analyze the webpage content below and extract opportunity information.

IMPORTANT RULES:
1. Return ONLY valid JSON - no markdown, no code blocks, no explanations.
2. NEVER invent missing information. If a value is not present on the page, use null (or "unknown" for free-text fields).
3. Be precise. Do not guess, do not assume, do not extrapolate.
4. Classify whether this page is actually an active opportunity listing.

Extract these exact fields in JSON format:
{
  "is_opportunity": true or false,
  "opportunity_type": "scholarship" | "internship" | "job" | null,
  "title": "string or null",
  "description": "string or null",
  "organization": "the REAL name of the organization/university/company offering the opportunity, or null",
  "field": "subject area such as computer science, engineering, medicine, or null",
  "study_level": "Bachelor" | "Master" | "PhD" | "Diploma" | "Certificate" | null,
  "location": "string or null",
  "funding": "Fully Funded" | "Partial" | "Paid" | "Unpaid" | null,
  "eligibility_requirements": "string or null",
  "eligible_countries": ["array of country names or regions, or []"],
  "citizenship_requirements": "string or null",
  "education_requirements": "string or null",
  "experience_requirements": "string or null",
  "language_requirements": "string or null",
  "deadline": "YYYY-MM-DD or null",
  "published_at": "YYYY-MM-DD or null",
  "official_url": "string or null",
  "application_url": "direct application/apply URL if one appears on the page, or null",
  "application_method": "online" | "email" | "post" | "in_person" | null
}

CLASSIFICATION RULES:
- is_opportunity = true ONLY if the page is about an ACTIVE scholarship, internship, or job with an application process.
- is_opportunity = false for: news articles, blog articles, general informational pages, discussions, social media posts, duplicate listings, expired announcements with no active application.

URL: {$url}

CONTENT:
{$content}
PROMPT;
    }

    /**
     * Validate structure and allowed enum values strictly.
     */
    private function validateExtractedData(array $data): array
    {
        $errors = [];

        if (!isset($data['is_opportunity']) || !is_bool($data['is_opportunity'])) {
            $errors[] = 'Missing or invalid is_opportunity field';
        }

        if (($data['is_opportunity'] ?? false) === true) {
            $type = $data['opportunity_type'] ?? null;
            if (!$type || !in_array($type, ['scholarship', 'internship', 'job'], true)) {
                $errors[] = 'Invalid or missing opportunity_type';
            }

            if (empty($data['title']) || !is_string($data['title'])) {
                $errors[] = 'Missing title for valid opportunity';
            }
        }

        if (isset($data['study_level']) && $data['study_level'] !== null) {
            if (!in_array($data['study_level'], ['Bachelor', 'Master', 'PhD', 'Diploma', 'Certificate'], true)) {
                $errors[] = 'Invalid study_level';
            }
        }

        if (isset($data['funding']) && $data['funding'] !== null) {
            if (!in_array($data['funding'], ['Fully Funded', 'Partial', 'Paid', 'Unpaid'], true)) {
                $errors[] = 'Invalid funding value';
            }
        }

        if (isset($data['application_method']) && $data['application_method'] !== null) {
            if (!in_array($data['application_method'], ['online', 'email', 'post', 'in_person'], true)) {
                $errors[] = 'Invalid application_method';
            }
        }

        foreach (['deadline', 'published_at'] as $dateField) {
            if (isset($data[$dateField]) && $data[$dateField] !== null && !$this->isValidDate($data[$dateField])) {
                $errors[] = "Invalid {$dateField} format";
            }
        }

        if (isset($data['eligible_countries']) && !is_array($data['eligible_countries'])) {
            $errors[] = 'eligible_countries must be an array';
        }

        foreach (['official_url', 'application_url'] as $urlField) {
            if (isset($data[$urlField]) && $data[$urlField] !== null && $data[$urlField] !== '') {
                if (!filter_var($data[$urlField], FILTER_VALIDATE_URL)) {
                    $errors[] = "Invalid {$urlField}";
                }
            }
        }

        return ['valid' => empty($errors), 'errors' => $errors];
    }

    /**
     * Normalize values and apply fallbacks after validation.
     */
    private function normalize(array $data): array
    {
        $data = $this->coerceBooleans($data);
        $data['title'] = $this->cleanText($data['title'] ?? null);
        $data['organization'] = $this->cleanText($data['organization'] ?? null);
        $data['field'] = $this->cleanText($data['field'] ?? null);
        $data['location'] = $this->cleanText($data['location'] ?? null);
        $data['deadline'] = $this->cleanText($data['deadline'] ?? null);
        $data['published_at'] = $this->cleanText($data['published_at'] ?? null);
        $data['application_url'] = $this->cleanText($data['application_url'] ?? null);

        $data['eligible_countries'] = array_values(array_filter(
            array_map(fn ($c) => $this->cleanText($c ?? null), $data['eligible_countries'] ?? []),
            fn ($c) => $c !== null && $c !== ''
        ));

        if (empty($data['study_level']) && ($data['opportunity_type'] ?? null) === 'job') {
            $data['study_level'] = null;
        }

        return $data;
    }

    private function isOpportunity(array $data): bool
    {
        return ($data['is_opportunity'] ?? false) === true
            && !empty($data['title'])
            && in_array($data['opportunity_type'] ?? null, ['scholarship', 'internship', 'job'], true);
    }

    /**
     * Convert string booleans / 0-1 ints the model may emit into real booleans
     * for the boolean fields, so strict validation accepts the page.
     */
    private function coerceBooleans(array $data): array
    {
        foreach (['is_opportunity'] as $field) {
            if (array_key_exists($field, $data) && is_string($data[$field])) {
                $data[$field] = in_array(strtolower(trim($data[$field])), ['true', '1', 'yes'], true);
            }
            if (array_key_exists($field, $data) && is_int($data[$field])) {
                $data[$field] = $data[$field] === 1;
            }
        }
        return $data;
    }

    /**
     * Strip any values the schema does not allow while keeping it debuggable.
     */
    private function sanitize(array $data): array
    {
        $allowed = [
            'is_opportunity', 'opportunity_type', 'title', 'description', 'organization',
            'field', 'study_level', 'location', 'funding', 'eligibility_requirements',
            'eligible_countries', 'citizenship_requirements', 'education_requirements',
            'experience_requirements', 'language_requirements', 'deadline', 'published_at',
            'official_url', 'application_url', 'application_method',
        ];

        return array_intersect_key($data, array_flip($allowed));
    }

    private function cleanText(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $text = trim((string) $value);
        if ($text === '' || strtolower($text) === 'unknown' || strtolower($text) === 'n/a') {
            return null;
        }
        return mb_substr($text, 0, 1000);
    }

    private function isValidDate(string $date): bool
    {
        return (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) && strtotime($date) !== false;
    }

    /**
     * Extract and normalize opportunity type to a database-friendly value.
     */
    public function normalizeOpportunityType(?string $type): ?string
    {
        if (!$type) {
            return null;
        }

        $typeMap = [
            'scholarship' => 'Scholarship',
            'fellowship' => 'Scholarship',
            'grant' => 'Scholarship',
            'internship' => 'Internship',
            'traineeship' => 'Internship',
            'job' => 'Job',
            'employment' => 'Job',
            'vacancy' => 'Job',
            'position' => 'Job',
        ];

        $normalized = strtolower(trim($type));
        return $typeMap[$normalized] ?? ucfirst($normalized);
    }
}
