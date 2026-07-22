<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    public function extractOpportunity($content)
    {
        $prompt = "
Extract opportunity data in valid JSON format ONLY. Do not include markdown code blocks or any explanation text.
If a field can be reasonably inferred from the content, do NOT return null.
Ensure the 'organization' field is the REAL name of the organization/company/university offering the opportunity. Do not extract terms like 'Apply Now' or 'Click Here'.

Extract these exact fields:
{
  \"title\": \"(string or null)\",
  \"description\": \"(string or null)\",
  \"organization\": \"(exact organization name, or null if absolutely not found)\",
  \"location\": \"(string or null)\",
  \"country\": \"(string or null)\",
  \"category\": \"(must be 'Job', 'Internship', or 'Scholarship')\",
  \"education_level\": \"(must be 'Bachelor', 'Master', 'PhD', 'Diploma', 'Certificate', or null)\",
  \"degree\": \"(string or null)\",
  \"study_field\": \"(string or null)\",
  \"funding\": \"(must be 'Fully Funded', 'Partial', 'Paid', 'Unpaid' or null)\",
  \"location_type\": \"(must be 'Remote', 'On-site', 'Hybrid', or null)\",
  \"deadline\": \"(YYYY-MM-DD or null)\"
}

From this content:
$content
";

        try {
            $response = Http::post(
                'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=' . env('GEMINI_API_KEY'),
                [
                    "contents" => [
                        [
                            "parts" => [
                                ["text" => $prompt]
                            ]
                        ]
                    ],
                    "generationConfig" => [
                        "temperature" => 0.1,
                    ]
                ]
            );

            $data = $response->json();
            $text = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
            
            Log::info('Gemini Raw:', ['text' => $text, 'full_response' => $data]);

            if (empty($text)) {
                return null;
            }

            return $this->cleanJson($text);
        } catch (\Exception $e) {
            Log::error('Gemini Extraction Error: ' . $e->getMessage());
            return null;
        }
    }

    private function cleanJson($text)
    {
        if (!$text) return null;
        
        $text = trim($text);
        
        // Remove markdown block if present
        $text = preg_replace('/```json|```/', '', $text);
        $text = trim($text);
        
        // Remove trailing commas which make JSON invalid
        $text = preg_replace('/,\s*([\]}])/m', '$1', $text);
        
        $decoded = json_decode($text, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::warning('JSON Decode Error: ' . json_last_error_msg(), ['text' => $text]);
            return null;
        }
        
        return $decoded;
    }
}