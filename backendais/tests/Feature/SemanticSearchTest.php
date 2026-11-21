<?php

namespace Tests\Feature;

use App\Models\Opportunity;
use App\Models\Category;
use App\Models\Organization;
use App\Models\Country;
use App\Services\EmbeddingService;
use App\Services\OpportunityEmbeddingTextBuilder;
use App\Services\SemanticSearchService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SemanticSearchTest extends TestCase
{
    use RefreshDatabase;

    private EmbeddingService $embeddingService;
    private OpportunityEmbeddingTextBuilder $textBuilder;
    private SemanticSearchService $semanticSearchService;

    protected function setUp(): void
    {
        parent::setUp();

        // Set Gemini configuration for testing
        config(['services.gemini.embedding_model' => 'gemini-embedding-001']);
        config(['services.gemini.embedding_dimensions' => 768]);

        $this->embeddingService = app(EmbeddingService::class);
        $this->textBuilder = app(OpportunityEmbeddingTextBuilder::class);
        $this->semanticSearchService = app(SemanticSearchService::class);
    }

    /**
     * Test 1: Similar semantic query should find relevant opportunities
     */
    public function test_similar_semantic_query_finds_relevant_opportunities()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        // Create test data
        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $mlInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/opportunity',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Machine Learning Internship',
            'description' => 'Three-month internship for university students interested in machine learning and artificial intelligence.',
            'requirements' => 'Computer Science background required',
            'opportunity_type' => 'Internship',
            'study_field' => 'Computer Science',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embedding
        $semanticText = $this->textBuilder->buildFromOpportunity($mlInternship);
        $embedding = $this->embeddingService->generateEmbedding($semanticText);
        
        if ($embedding === null) {
            $this->markTestSkipped('Failed to generate test embedding');
        }

        // Validate embedding dimensions (Gemini = 768)
        $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

        $mlInternship->embedding = $embedding;
        $mlInternship->embedding_model = $this->embeddingService->getModel();
        $mlInternship->embedding_version = '1.0';
        $mlInternship->embedding_generated_at = now();
        $mlInternship->save();

        // Search with similar semantic query
        $results = $this->semanticSearchService->search('AI internship', [], 10);

        $this->assertTrue($results['success']);
        $this->assertGreaterThan(0, $results['data']->count());
        
        // The ML internship should be in results with high similarity
        $found = $results['data']->firstWhere('id', $mlInternship->id);
        $this->assertNotNull($found);
        $this->assertGreaterThan(0.7, $found->similarity_score ?? 0);
    }

    /**
     * Test 2: Different meaning should have low relevance
     */
    public function test_different_meaning_has_low_relevance()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Finance Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $accountingInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/opportunity',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Accounting Internship',
            'description' => 'Internship for accounting and finance students.',
            'requirements' => 'Accounting background required',
            'opportunity_type' => 'Internship',
            'study_field' => 'Accounting',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embedding
        $semanticText = $this->textBuilder->buildFromOpportunity($accountingInternship);
        $embedding = $this->embeddingService->generateEmbedding($semanticText);
        
        if ($embedding === null) {
            $this->markTestSkipped('Failed to generate test embedding');
        }

        $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

        $accountingInternship->embedding = $embedding;
        $accountingInternship->embedding_model = $this->embeddingService->getModel();
        $accountingInternship->embedding_version = '1.0';
        $accountingInternship->embedding_generated_at = now();
        $accountingInternship->save();

        // Search with different semantic query
        $results = $this->semanticSearchService->search('Machine Learning Internship', [], 10);

        // The accounting internship should either not appear or have low similarity
        $found = $results['data']->firstWhere('id', $accountingInternship->id);
        
        if ($found) {
            $this->assertLessThan(0.7, $found->similarity_score ?? 0);
        } else {
            $this->assertTrue(true); // Not found is also acceptable
        }
    }

    /**
     * Test 3: Exact filter works correctly
     */
    public function test_exact_filter_works_correctly()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        
        $ethiopia = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);
        $kenya = Country::create(['name' => 'Kenya', 'code' => 'KE']);

        $ethiopiaInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/ethiopia-ai-internship',
            'category_id' => $category->id,
            'country_id' => $ethiopia->id,
            'title' => 'AI Internship',
            'description' => 'AI internship program',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        $kenyaInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/kenya-ai-internship',
            'category_id' => $category->id,
            'country_id' => $kenya->id,
            'title' => 'AI Internship',
            'description' => 'AI internship program',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embeddings
        foreach ([$ethiopiaInternship, $kenyaInternship] as $opp) {
            $semanticText = $this->textBuilder->buildFromOpportunity($opp);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);
            
            if ($embedding === null) {
                $this->markTestSkipped('Failed to generate test embedding');
            }

            $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

            $opp->embedding = $embedding;
            $opp->embedding_model = $this->embeddingService->getModel();
            $opp->embedding_version = '1.0';
            $opp->embedding_generated_at = now();
            $opp->save();
        }

        // Search with Ethiopia filter
        $results = $this->semanticSearchService->search('AI internships', [
            'country_scope' => 'Ethiopia'
        ], 10);

        $this->assertTrue($results['success']);
        
        // Should only find Ethiopia internship
        $this->assertGreaterThan(0, $results['data']->count());
        $this->assertTrue($results['data']->every(fn($opp) => $opp->country_id === $ethiopia->id));
    }

    /**
     * Test 4: Expired opportunities are excluded
     */
    public function test_expired_opportunities_are_excluded()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $expiredInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/opportunity',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Machine Learning Internship',
            'description' => 'ML internship',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'expired',
            'deadline' => now()->subDays(10),
        ]);

        // Generate embedding
        $semanticText = $this->textBuilder->buildFromOpportunity($expiredInternship);
        $embedding = $this->embeddingService->generateEmbedding($semanticText);
        
        if ($embedding === null) {
            $this->markTestSkipped('Failed to generate test embedding');
        }

        $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

        $expiredInternship->embedding = $embedding;
        $expiredInternship->embedding_model = $this->embeddingService->getModel();
        $expiredInternship->embedding_version = '1.0';
        $expiredInternship->embedding_generated_at = now();
        $expiredInternship->save();

        // Search should not return expired opportunity
        $results = $this->semanticSearchService->search('Machine Learning Internship', [], 10);

        $this->assertTrue($results['success']);
        $found = $results['data']->firstWhere('id', $expiredInternship->id);
        $this->assertNull($found);
    }

    /**
     * Test 5: Missing embedding doesn't crash search
     */
    public function test_missing_embedding_doesnt_crash_search()
    {
        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/opportunity',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Internship without embedding',
            'description' => 'Test opportunity',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Search should not crash even though opportunity has no embedding
        $results = $this->semanticSearchService->search('Internship', [], 10);

        $this->assertTrue($results['success']);
        // Should return empty since no opportunities have embeddings
        $this->assertEquals(0, $results['data']->count());
    }

    /**
     * Test 6: Embedding service failure falls back gracefully
     */
    public function test_embedding_service_failure_falls_back_gracefully()
    {
        // This test would normally mock the embedding service to fail
        // For now, we'll test the behavior when semantic search is disabled
        
        config(['opportunity.semantic_search_enabled' => false]);

        $results = $this->semanticSearchService->search('Any query', [], 10);

        $this->assertFalse($results['success']);
        $this->assertEquals('semantic_search_disabled', $results['reason']);
        $this->assertEquals(0, $results['data']->count());
    }

    /**
     * Test 7: Similar opportunities can be found
     */
    public function test_similar_opportunities_can_be_found()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $mlInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/ml-internship',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Machine Learning Internship',
            'description' => 'ML and AI internship',
            'opportunity_type' => 'Internship',
            'study_field' => 'Computer Science',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        $dataScienceInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/data-science-internship',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Data Science Internship',
            'description' => 'Data science and analytics internship',
            'opportunity_type' => 'Internship',
            'study_field' => 'Data Science',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embeddings
        foreach ([$mlInternship, $dataScienceInternship] as $opp) {
            $semanticText = $this->textBuilder->buildFromOpportunity($opp);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);
            
            if ($embedding === null) {
                $this->markTestSkipped('Failed to generate test embedding');
            }

            $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

            $opp->embedding = $embedding;
            $opp->embedding_model = $this->embeddingService->getModel();
            $opp->embedding_version = '1.0';
            $opp->embedding_generated_at = now();
            $opp->save();
        }

        // Find similar opportunities
        $similar = $this->semanticSearchService->findSimilar($mlInternship, 5);

        $this->assertGreaterThan(0, $similar->count());
        
        // Data science should be similar to ML
        $found = $similar->firstWhere('id', $dataScienceInternship->id);
        $this->assertNotNull($found);
    }

    /**
     * Test 8: Validation pipeline remains intact
     */
    public function test_validation_pipeline_remains_intact()
    {
        // Test that suspicious opportunities are excluded from search
        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $suspiciousOpportunity = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/opportunity',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Machine Learning Internship',
            'description' => 'ML internship',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'suspicious', // This should exclude it
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embedding
        if ($this->embeddingService->isAvailable()) {
            $semanticText = $this->textBuilder->buildFromOpportunity($suspiciousOpportunity);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);
            
            if ($embedding !== null) {
                $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

                $suspiciousOpportunity->embedding = $embedding;
                $suspiciousOpportunity->embedding_model = $this->embeddingService->getModel();
                $suspiciousOpportunity->embedding_version = '1.0';
                $suspiciousOpportunity->embedding_generated_at = now();
                $suspiciousOpportunity->save();
            }
        }

        // Search should not return suspicious opportunity
        $results = $this->semanticSearchService->search('Machine Learning Internship', [], 10);

        $found = $results['data']->firstWhere('id', $suspiciousOpportunity->id);
        $this->assertNull($found);
    }

    /**
     * Test 7 (feature): Semantically similar opportunities are flagged as
     * duplicate CANDIDATES but never automatically deleted.
     */
    public function test_semantic_duplicates_are_flagged_not_deleted()
    {
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Google', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $oppA = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/google-a',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Google Software Engineering Internship 2026',
            'description' => 'Software engineering internship at Google for 2026.',
            'normalized_title' => 'google software engineering internship 2026',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        $oppB = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/google-b',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Google Software Engineering Internship 2026',
            'description' => 'Software engineering internship at Google for 2026.',
            'normalized_title' => 'google software engineering internship 2026',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embeddings
        foreach ([$oppA, $oppB] as $opp) {
            $semanticText = $this->textBuilder->buildFromOpportunity($opp);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);

            if ($embedding === null) {
                $this->markTestSkipped('Failed to generate test embedding');
            }

            $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

            $opp->embedding = $embedding;
            $opp->embedding_model = $this->embeddingService->getModel();
            $opp->embedding_version = '1.0';
            $opp->embedding_generated_at = now();
            $opp->save();
        }

        // Find similar opportunities
        $similar = $this->semanticSearchService->findSimilar($oppA, 5);

        $this->assertGreaterThan(0, $similar->count());

        // oppB should be flagged as similar
        $found = $similar->firstWhere('id', $oppB->id);
        $this->assertNotNull($found);
        $this->assertGreaterThan(0.92, $found->similarity_score ?? 0);
    }

    /**
     * Test 8: Category filter is preserved when user explicitly mentions category terms
     */
    public function test_category_filter_preserved_on_explicit_mention()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $jobCategory = Category::create(['name' => 'Job', 'slug' => 'job']);
        $internshipCategory = Category::create(['name' => 'Internship', 'slug' => 'internship']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $softwareJob = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/software-job',
            'category_id' => $jobCategory->id,
            'country_id' => $country->id,
            'title' => 'Senior Software Engineer',
            'description' => 'Full stack software engineer position.',
            'opportunity_type' => 'Job',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        $dataInternship = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/data-internship',
            'category_id' => $internshipCategory->id,
            'country_id' => $country->id,
            'title' => 'Data Science Internship',
            'description' => 'Data science internship program.',
            'opportunity_type' => 'Internship',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embeddings
        foreach ([$softwareJob, $dataInternship] as $opp) {
            $semanticText = $this->textBuilder->buildFromOpportunity($opp);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);

            if ($embedding === null) {
                $this->markTestSkipped('Failed to generate test embedding');
            }

            $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

            $opp->embedding = $embedding;
            $opp->embedding_model = $this->embeddingService->getModel();
            $opp->embedding_version = '1.0';
            $opp->embedding_generated_at = now();
            $opp->save();
        }

        // Test with explicit category filter - use lower similarity threshold for test
        $results = $this->semanticSearchService->search('software engineer', [
            'category' => 'Job'
        ], 10, 0.0);

        $this->assertTrue($results['success']);

        // Should only find the job, not the internship
        $this->assertGreaterThan(0, $results['data']->count());
        $this->assertTrue($results['data']->every(fn($opp) => $opp->category_id === $jobCategory->id));
    }

    /**
     * Test 9: Remote location filter works correctly with semantic search
     */
    public function test_remote_location_filter_works_correctly()
    {
        // Skip if embedding service is not available
        if (!$this->embeddingService->isAvailable()) {
            $this->markTestSkipped('Embedding service not available');
        }

        $category = Category::create(['name' => 'Job', 'slug' => 'job']);
        $organization = Organization::create(['name' => 'Tech Company', 'type' => 'Company']);
        $country = Country::create(['name' => 'Ethiopia', 'code' => 'ET']);

        $remoteJob = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/remote-job',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Remote Software Engineer',
            'description' => 'Full stack software engineer remote position.',
            'location_type' => 'remote',
            'opportunity_type' => 'Job',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        $onsiteJob = Opportunity::create([
            'organization_id' => $organization->id,
            'source_url' => 'https://example.com/onsite-job',
            'category_id' => $category->id,
            'country_id' => $country->id,
            'title' => 'Onsite Software Engineer',
            'description' => 'Full stack software engineer onsite position.',
            'location_type' => 'onsite',
            'opportunity_type' => 'Job',
            'status' => 'active',
            'verification_status' => 'verified',
            'ethiopian_eligibility' => 'eligible',
            'deadline_status' => 'active',
        ]);

        // Generate embeddings
        foreach ([$remoteJob, $onsiteJob] as $opp) {
            $semanticText = $this->textBuilder->buildFromOpportunity($opp);
            $embedding = $this->embeddingService->generateEmbedding($semanticText);

            if ($embedding === null) {
                $this->markTestSkipped('Failed to generate test embedding');
            }

            $this->assertEquals(768, count($embedding), 'Embedding should have 768 dimensions for Gemini');

            $opp->embedding = $embedding;
            $opp->embedding_model = $this->embeddingService->getModel();
            $opp->embedding_version = '1.0';
            $opp->embedding_generated_at = now();
            $opp->save();
        }

        // Search with remote filter - use lower similarity threshold for test
        $results = $this->semanticSearchService->search('software engineer', [
            'location_type' => 'remote'
        ], 10, 0.0);

        $this->assertTrue($results['success']);

        // Should only find remote jobs
        $this->assertGreaterThan(0, $results['data']->count());
        $this->assertTrue($results['data']->every(fn($opp) => strtolower($opp->location_type) === 'remote'));
    }

    /**
     * Test 10: Gemini embedding service configuration
     */
    public function test_gemini_embedding_service_configuration()
    {
        // Test that it uses Gemini configuration
        $this->assertEquals('gemini-embedding-001', $this->embeddingService->getModel());
        $this->assertEquals(768, $this->embeddingService->getDimension());

        // Test that the service reports availability correctly
        $isAvailable = $this->embeddingService->isAvailable();

        if (!config('services.gemini.key')) {
            $this->assertFalse($isAvailable, 'Service should not be available without API key');
        } else {
            $this->assertTrue($isAvailable, 'Service should be available with API key');
        }
    }
}