<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use App\Models\Opportunity;

class FetchOpportunities extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'fetch:opportunities';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fetch opportunities from web using SerpAPI and Gemini';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $topics = [
            "AI scholarship Germany",
            "software internship UK",
            "graduate jobs USA",
            "fully funded scholarship Europe"
        ];

        foreach ($topics as $topic) {

            // STEP 1: Search using SerpAPI
            $search = Http::get('https://serpapi.com/search.json', [
                'q' => $topic,
                'api_key' => env('SERPAPI_KEY')
            ]);

            $results = $search->json()['organic_results'] ?? [];

            foreach (array_slice($results, 0, 3) as $item) {

                $url = $item['link'] ?? null;

                if (!$url) {
                    continue;
                }

                try {

                    // STEP 2: Fetch webpage
                    $html = Http::timeout(10)->get($url)->body();

                    // STEP 3: Limit text
                    $text = substr(strip_tags($html), 0, 4000);

                    // STEP 4: Send to Gemini
                    $ai = Http::post(
                        "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=" . env('GEMINI_API_KEY'),
                        [
                            "contents" => [[
                                "parts" => [[
                                    "text" => "
Extract opportunity details from this text.

Return ONLY JSON:
{
  \"title\": \"\",
  \"organization\": \"\",
  \"country\": \"\",
  \"deadline\": \"YYYY-MM-DD\",
  \"type\": \"Scholarship/Internship/Job\",
  \"funding\": \"\",
  \"field\": \"\",
  \"description\": \"\"
}

Text:
$text
"
                                ]]
                            ]]
                        ]
                    );

                    // STEP 5: Parse Gemini response
                    $parsed = $this->parseGemini($ai->json());

                    if (!$parsed) {
                        continue;
                    }

                    // STEP 6: Validation
                    if (
                        empty($parsed['title']) ||
                        empty($parsed['deadline']) ||
                        strtotime($parsed['deadline']) < time()
                    ) {
                        continue;
                    }

                    // STEP 7: Duplicate check
                    if (Opportunity::where('title', $parsed['title'])->exists()) {
                        continue;
                    }

                    // STEP 8: Save
                    Opportunity::create([
                        'title' => $parsed['title'],
                        'organization' => $parsed['organization'] ?? null,
                        'country' => $parsed['country'] ?? null,
                        'deadline' => $parsed['deadline'],
                        'type' => $parsed['type'] ?? null,
                        'funding' => $parsed['funding'] ?? null,
                        'field' => $parsed['field'] ?? null,
                        'description' => $parsed['description'] ?? null,
                        'source_url' => $url,
                    ]);

                } catch (\Exception $e) {
                    continue;
                }
            }
        }

        $this->info('Opportunities fetched successfully.');
    }

    private function parseGemini($response)
    {
        try {
            $text = $response['candidates'][0]['content']['parts'][0]['text'] ?? null;

            if (!$text) {
                return null;
            }

            $text = trim($text);
            $text = preg_replace('/```json|```/', '', $text);

            return json_decode($text, true);

        } catch (\Exception $e) {
            return null;
        }
    }
}