<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$prompt = "
Extract opportunity data in valid JSON format. Do not wrap in markdown.
Extract these exact fields:
{
  \"title\": \"(string or null)\",
  \"description\": \"(string or null)\",
  \"organization\": \"(string or null)\",
  \"location\": \"(string or null)\",
  \"country\": \"(string or null)\",
  \"category\": \"(must be 'Job', 'Internship', or 'Scholarship')\",
  \"education_level\": \"(must be 'Bachelor', 'Master', 'PhD', or null)\",
  \"deadline\": \"(YYYY-MM-DD or null)\"
}

From this content:
Title: SWE Intern
Snippet: hiring
URL: http
";

$response = \Illuminate\Support\Facades\Http::post(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' . env('GEMINI_API_KEY'),
    [
        "contents" => [
            [
                "parts" => [
                    ["text" => $prompt]
                ]
            ]
        ]
    ]
);

$text = $response['candidates'][0]['content']['parts'][0]['text'] ?? null;
var_dump($response->json());
var_dump($text);
