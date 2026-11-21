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
  "opportunity_type": "scholarship" | "internship" | "job" | "training" | "competition" | null,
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
  "deadline": "YYYY-MM-DD or null (the specific closing date if mentioned, or null if rolling/open until filled/not stated)",
  "deadline_raw": "exact deadline or closing date text as stated on the page, e.g. '15 March 2026', 'March 31, 2026', 'Rolling', 'Open until filled', 'Ongoing', or null if not stated",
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
            if (!$type || !in_array($type, ['scholarship', 'internship', 'job', 'training', 'competition'], true)) {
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

        // Date validation is non-fatal: dates are normalized and parsed in normalize()
        // If a date string cannot be parsed into ISO, it is kept in deadline_raw
        // without failing the entire extraction.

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

        // Preserve raw deadline text before normalization
        $rawDeadline = $this->cleanText($data['deadline_raw'] ?? null) ?: $this->cleanText($data['deadline'] ?? null);
        $data['deadline_raw'] = $rawDeadline;

        // Normalize deadline to ISO format if possible
        $data['deadline'] = $this->cleanText($data['deadline'] ?? null);
        if ($data['deadline'] !== null) {
            $normalizedDeadline = $this->parseFlexibleDate($data['deadline']);
            $data['deadline'] = $normalizedDeadline; // null if unparseable or rolling
        }

        // Normalize published_at to ISO format
        $data['published_at'] = $this->cleanText($data['published_at'] ?? null);
        if ($data['published_at'] !== null) {
            $normalizedPublished = $this->parseFlexibleDate($data['published_at']);
            $data['published_at'] = $normalizedPublished;
        }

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
            && in_array($data['opportunity_type'] ?? null, ['scholarship', 'internship', 'job', 'training', 'competition'], true);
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
            'experience_requirements', 'language_requirements', 'deadline', 'deadline_raw', 'published_at',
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

    public function isValidDate(string $date): bool
    {
        $parsed = $this->parseFlexibleDate($date);
        return $parsed !== null;
    }

    /**
     * Parse date from various formats and normalize to ISO format (YYYY-MM-DD).
     * Supports: "15 March 2026", "30/06/2026", "March 15, 2026", "March 2026", etc.
     */
    public function parseFlexibleDate(string $date): ?string
    {
        $raw = trim($date);
        if ($raw === '' || in_array(strtolower($raw), ['null', 'none', 'unknown', 'n/a', 'tbd', 'open', 'ongoing', 'rolling', 'open until filled'], true)) {
            return null;
        }

        // Clean common prefixes, prepositions and noise
        $cleaned = preg_replace('/^(deadline|application deadline|apply by|closing date|closes on|due date|by|before|on|until|posted on|updated)[:\s]+/i', '', $raw);
        $cleaned = trim($cleaned, " \t\n\r\0\x0B.,;:-");

        // Try standard ISO regex first (YYYY-MM-DD or YYYY/MM/DD)
        if (preg_match('/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/', $cleaned, $m)) {
            if (checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
                return sprintf('%04d-%02d-%02d', $m[1], $m[2], $m[3]);
            }
        }

        // Try European / common numeric dates (DD-MM-YYYY or DD/MM/YYYY)
        if (preg_match('/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/', $cleaned, $m)) {
            // First treat as day/month/year
            if (checkdate((int) $m[2], (int) $m[1], (int) $m[3])) {
                return sprintf('%04d-%02d-%02d', $m[3], $m[2], $m[1]);
            }
            // Else treat as month/day/year (US format)
            if (checkdate((int) $m[1], (int) $m[2], (int) $m[3])) {
                return sprintf('%04d-%02d-%02d', $m[3], $m[1], $m[2]);
            }
        }

        // Try common date formats
        $formats = [
            'd F Y',      // 15 March 2026
            'F d, Y',     // March 15, 2026
            'F d Y',      // March 15 2026
            'd M Y',      // 15 Mar 2026
            'M d, Y',     // Mar 15, 2026
            'M d Y',      // Mar 15 2026
            'F jS, Y',    // March 15th, 2026
            'jS F Y',     // 15th March 2026
            'jS M Y',     // 15th Mar 2026
            'd/m/Y',      // 30/06/2026
            'm/d/Y',      // 06/30/2026
            'Y-m-d',      // 2026-03-15 (ISO)
            'Y/m/d',      // 2026/03/15
            'Y.m.d',      // 2026.03.15
            'd.m.Y',      // 15.03.2026
            'd-m-Y',      // 15-03-2026
        ];

        foreach ($formats as $format) {
            try {
                $parsed = \Carbon\Carbon::createFromFormat($format, $cleaned);
                if ($parsed !== false) {
                    return $parsed->format('Y-m-d');
                }
            } catch (\Exception $e) {
                continue;
            }
        }

        // Try Month and Year (e.g. "March 2026" or "Nov 2026" -> set to end of month)
        $monthYearFormats = ['F Y', 'M Y'];
        foreach ($monthYearFormats as $format) {
            try {
                $parsed = \Carbon\Carbon::createFromFormat($format, $cleaned);
                if ($parsed !== false) {
                    return $parsed->endOfMonth()->format('Y-m-d');
                }
            } catch (\Exception $e) {
                continue;
            }
        }

        // Try strtotime as fallback
        $timestamp = strtotime($cleaned);
        if ($timestamp !== false && $timestamp > 0) {
            $year = (int) date('Y', $timestamp);
            if ($year >= 2020 && $year <= 2040) {
                return date('Y-m-d', $timestamp);
            }
        }

        return null;
    }

    /**
     * Heuristic scanner for deadline patterns directly from HTML/page text.
     *
     * @return array{deadline: ?string, deadline_raw: ?string, status: string, reason: string}
     */
    public function extractDeadlinesFromContent(string $content): array
    {
        // 1. Check for rolling / ongoing indicators first
        if (preg_match('/\b(rolling basis|open until filled|applications? reviewed on a rolling basis|ongoing|continuous recruitment|year-round)\b/i', $content, $m)) {
            return [
                'deadline' => null,
                'deadline_raw' => trim($m[0]),
                'status' => 'active',
                'reason' => 'Rolling deadline (open until filled)',
            ];
        }

        // 2. Scan for explicit deadline phrases with dates
        $patterns = [
            '/(?:application\s+deadline|deadline|closing\s+date|apply\s+by|closes\s+on|due\s+date)[:\s]+([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+\s+[0-9]{4})/i',
            '/(?:application\s+deadline|deadline|closing\s+date|apply\s+by|closes\s+on|due\s+date)[:\s]+([A-Za-z]+\s+[0-9]{1,2}(?:st|nd|rd|th)?,?\s+[0-9]{4})/i',
            '/(?:application\s+deadline|deadline|closing\s+date|apply\s+by|closes\s+on|due\s+date)[:\s]+([0-9]{4}[-\/.][0-9]{1,2}[-\/.][0-9]{1,2})/i',
            '/(?:application\s+deadline|deadline|closing\s+date|apply\s+by|closes\s+on|due\s+date)[:\s]+([0-9]{1,2}[-\/.][0-9]{1,2}[-\/.][0-9]{4})/i',
            '/(?:application\s+deadline|deadline|closing\s+date|apply\s+by|closes\s+on|due\s+date)[:\s]+([A-Za-z]+\s+[0-9]{4})/i',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $content, $matches)) {
                $rawText = trim($matches[1]);
                $parsed = $this->parseFlexibleDate($rawText);
                if ($parsed !== null) {
                    return [
                        'deadline' => $parsed,
                        'deadline_raw' => $rawText,
                        'status' => 'active',
                        'reason' => 'Extracted deadline (' . $parsed . ') from page content',
                    ];
                }
            }
        }

        return [
            'deadline' => null,
            'deadline_raw' => null,
            'status' => 'unavailable',
            'reason' => 'No deadline provided on the page.',
        ];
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
            'training' => 'Training',
            'bootcamp' => 'Training',
            'course' => 'Training',
            'workshop' => 'Training',
            'competition' => 'Competition',
            'contest' => 'Competition',
            'hackathon' => 'Competition',
            'challenge' => 'Competition',
        ];

        $normalized = strtolower(trim($type));
        return $typeMap[$normalized] ?? ucfirst($normalized);
    }
}
