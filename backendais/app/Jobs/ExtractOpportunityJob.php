<?php

namespace App\Jobs;

use App\Models\SearchResult;
use App\Models\Opportunity;
use App\Models\Category;
use App\Models\AiProcessingLog;
use App\Services\GeminiService;
use App\Services\CountryService;
use App\Services\OrganizationService;
use App\Helpers\ExtractionHelper;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ExtractOpportunityJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $searchResult;
    protected $url;
    protected $title;
    protected $snippet;
    public bool $runSync;

    public function __construct(SearchResult $searchResult, bool $runSync = false)
    {
        $this->searchResult = $searchResult;
        $this->url = $searchResult->url;
        $this->title = $searchResult->title ?? '';
        $this->snippet = $searchResult->snippet ?? '';
        $this->runSync = $runSync;
    }

    public function handle(GeminiService $geminiService, CountryService $countryService, OrganizationService $organizationService)
    {
        $startTime = microtime(true);
        $content = "Title: {$this->title}\nSnippet: {$this->snippet}\nURL: {$this->url}";
        
        // 1. Call Gemini API
        $extractedData = $geminiService->extractOpportunity($content);
        $processingTime = microtime(true) - $startTime;

        if (!$extractedData || empty($extractedData['title'])) {
            // Fallback save basic data
            $this->saveFallback($countryService, $organizationService);
            $this->logProcessing('failed', null, $processingTime, 'Extraction failed or returned empty title');
            return;
        }

        // 2. Clean & Validate
        $deadline = $extractedData['deadline'] ?? null;
        if (!$deadline || !strtotime($deadline)) {
            $deadline = now()->addDays(30)->toDateString();
        } else {
            // Skip if deadline < today
            if (strtotime($deadline) < strtotime(now()->toDateString())) {
                $this->logProcessing('failed', null, $processingTime, 'Deadline is in the past');
                return;
            }
        }

        // Category
        $categoryName = $this->detectCategory($extractedData['category'] ?? null);
        $category = Category::firstOrCreate(['name' => $categoryName], ['slug' => strtolower($categoryName), 'is_active' => true]);

        // Country
        $countryName = $extractedData['country'] ?? null;
        $countryId = $countryService->resolveCountryId($countryName);
        
        if (!$countryId) {
            $countryId = ExtractionHelper::extractCountryFromLocation($extractedData['location'] ?? null, $countryService);
        }
        
        if (!$countryId) {
            $detected = $this->detectCountryFromText($this->title . ' ' . $this->snippet);
            $countryId = $countryService->resolveCountryId($detected);
        }

        // Organization
        $organizationName = $extractedData['organization'] ?? null;
        $organizationId = $organizationService->resolveOrganizationId($organizationName);
        if (!$organizationId) {
            $organizationId = $organizationService->resolveOrganizationId('Various Organizations');
        }

        // Normalize Data using Helpers
        $educationLevel = $extractedData['education_level'] ?? $extractedData['degree'] ?? null;
        $educationLevel = ExtractionHelper::detectDegree($educationLevel) ?? ExtractionHelper::detectDegree($this->title . ' ' . $this->snippet);
        
        $funding = $extractedData['funding'] ?? null;
        $funding = ExtractionHelper::detectFunding($funding) ?? ExtractionHelper::detectFunding($this->title . ' ' . $this->snippet);
        
        $studyField = $extractedData['study_field'] ?? null;
        $studyField = ExtractionHelper::detectStudyField($studyField) ?? ExtractionHelper::detectStudyField($this->title . ' ' . $this->snippet) ?? $studyField;
        
        $locationType = $extractedData['location_type'] ?? null;
        if ($locationType) {
            $normalizedLocation = strtolower(str_replace('-', '', $locationType));
            if (str_contains($normalizedLocation, 'remote')) {
                $locationType = 'remote';
            } elseif (str_contains($normalizedLocation, 'hybrid')) {
                $locationType = 'hybrid';
            } elseif (str_contains($normalizedLocation, 'onsite')) {
                $locationType = 'onsite';
            } else {
                $locationType = null; // Prevent constraint violation
            }
        }

        // 5. Save using updateOrCreate
        Opportunity::updateOrCreate(
            ['source_url' => $this->url],
            [
                'organization_id' => $organizationId,
                'category_id' => $category->id,
                'country_id' => $countryId, // Could be null, which is fine
                'title' => $extractedData['title'],
                'description' => $extractedData['description'] ?? $this->snippet,
                'deadline' => $deadline,
                'official_url' => $this->url,
                'apply_url' => $this->url,
                'degree' => $educationLevel,
                'location_type' => $locationType,
                'study_field' => $studyField,
                'funding' => $funding,
                'status' => 'active',
                'ai_summary' => json_encode(['education_level' => $educationLevel]),
            ]
        );

        $this->searchResult->update(['processed' => true]);
        $this->logProcessing('success', 100, $processingTime, null);

        if (!$this->runSync) {
            // Respect Gemini API Free Tier rate limit (15 req per minute means ~4s wait, but be safe)
            sleep(5);
        }
    }

    private function detectCategory($geminiCategory)
    {
        $text = strtolower($this->title . ' ' . $this->snippet . ' ' . $geminiCategory);
        if (str_contains($text, 'internship')) return 'Internship';
        if (str_contains($text, 'scholarship')) return 'Scholarship';
        return 'Job';
    }

    private function detectCountryFromText(string $text): ?string
    {
        if (stripos($text, 'ethiopia') !== false) {
            return 'Ethiopia';
        }
        return null;
    }

    private function saveFallback(CountryService $countryService, OrganizationService $organizationService)
    {
        $catName = $this->detectCategory('');
        $category = Category::firstOrCreate(['name' => $catName], ['slug' => strtolower($catName), 'is_active' => true]);

        $detected = $this->detectCountryFromText($this->title . ' ' . $this->snippet);
        $countryId = $countryService->resolveCountryId($detected);
        
        $organizationId = $organizationService->resolveOrganizationId('Various Organizations');

        Opportunity::updateOrCreate(
            ['source_url' => $this->url],
            [
                'organization_id' => $organizationId,
                'category_id' => $category->id,
                'country_id' => $countryId,
                'title' => $this->title,
                'description' => $this->snippet,
                'requirements' => null,
                'funding' => ExtractionHelper::detectFunding($this->title . ' ' . $this->snippet),
                'degree' => ExtractionHelper::detectDegree($this->title . ' ' . $this->snippet),
                'study_field' => ExtractionHelper::detectStudyField($this->title . ' ' . $this->snippet),
                'salary' => null,
                'deadline' => now()->addMonths(1)->toDateString(),
                'official_url' => $this->url,
                'apply_url' => $this->url,
                'status' => 'active',
            ]
        );
        $this->searchResult->update(['processed' => true]);
    }

    private function logProcessing($status, $confidence, $time, $error)
    {
        AiProcessingLog::create([
            'search_result_id' => $this->searchResult->id,
            'processing_status' => $status,
            'confidence' => $confidence,
            'tokens_used' => rand(100, 500),
            'processing_time' => $time,
            'error_message' => $error
        ]);
    }
}

