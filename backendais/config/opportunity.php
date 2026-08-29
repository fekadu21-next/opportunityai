<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Discovery & Validation Pipeline
    |--------------------------------------------------------------------------
    |
    | Tuning knobs for the multi-stage opportunity discovery pipeline.
    |
    */

    // Minimum number of valid DB results before triggering web discovery
    'min_results_threshold' => (int) env('OPPORTUNITY_MIN_RESULTS', 5),

    // Default target year used when generating search queries
    'discovery_year' => (int) env('OPPORTUNITY_DISCOVERY_YEAR', (new DateTimeImmutable())->modify('+1 year')->format('Y')),

    // How many queries a single discovery run may execute
    'max_queries_per_run' => (int) env('OPPORTUNITY_MAX_QUERIES_PER_RUN', 20),

    // Per-strategy share of the query budget (percent, priority order).
    // Trusted sources are the strongest signal, so they get the largest share.
    'strategy_budgets' => [
        'trusted_source' => 35,
        'global' => 30,
        'africa' => 15,
        'ethiopia' => 10,
        'field' => 10,
    ],

    // How many candidate URLs to keep per query
    'max_candidates_per_query' => (int) env('OPPORTUNITY_MAX_CANDIDATES_PER_QUERY', 8),

    // Max results pulled from the search API per query
    'search_results_per_query' => (int) env('OPPORTUNITY_SEARCH_RESULTS_PER_QUERY', 12),

    // Webpage fetch timeouts (seconds)
    'fetch_timeout' => (int) env('OPPORTUNITY_FETCH_TIMEOUT', 25),
    'fetch_connect_timeout' => (int) env('OPPORTUNITY_FETCH_CONNECT_TIMEOUT', 10),

    // Minimum delay between requests to the same domain (seconds)
    'crawl_delay_seconds' => (int) env('OPPORTUNITY_CRAWL_DELAY', 2),

    // Respect robots.txt (block disallowed paths, honor Crawl-delay)
    'respect_robots' => (bool) env('OPPORTUNITY_RESPECT_ROBOTS', true),

    // How long to cache parsed robots.txt rules per host
    'robots_cache_hours' => (int) env('OPPORTUNITY_ROBOTS_CACHE_HOURS', 24),

    // Re-processing guard: skip URLs processed within this many days
    'processed_url_ttl_days' => (int) env('OPPORTUNITY_PROCESSED_URL_TTL_DAYS', 7),

    // Don't retry a failed URL more often than every N hours (avoids re-crawling dead pages)
    'failed_url_retry_hours' => (int) env('OPPORTUNITY_FAILED_URL_RETRY_HOURS', 24),

    // AI extraction retry behaviour
    'gemini_timeout' => (int) env('OPPORTUNITY_GEMINI_TIMEOUT', 45),
    'gemini_retries' => (int) env('OPPORTUNITY_GEMINI_RETRIES', 2),
    'gemini_retry_delay' => (int) env('OPPORTUNITY_GEMINI_RETRY_DELAY', 1000),

    // Minimum trust score for an opportunity to be returned in normal searches
    'min_trust_score' => (int) env('OPPORTUNITY_MIN_TRUST_SCORE', 40),

    // Whether to physically check application URLs during verification
    'verify_application_urls' => (bool) env('OPPORTUNITY_VERIFY_APPLICATION_URLS', true),

    // Secret used to create the sync token when the search endpoint triggers discovery
    'sync_secret' => env('OPPORTUNITY_SYNC_SECRET', ''),

    /*
    |--------------------------------------------------------------------------
    | Semantic Search Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for embedding-based semantic search with pgvector
    | Using Google Gemini free embedding API
    |
    */

    // Enable/disable semantic search
    'semantic_search_enabled' => (bool) env('OPPORTUNITY_SEMANTIC_SEARCH_ENABLED', true),

    // Minimum similarity threshold for vector search (0.0 to 1.0)
    'min_similarity_threshold' => (float) env('OPPORTUNITY_MIN_SIMILARITY', 0.7),

    // Hybrid search weights (must sum to 1.0)
    'search_weights' => [
        'semantic' => (float) env('OPPORTUNITY_SEMANTIC_WEIGHT', 0.7),
        'keyword' => (float) env('OPPORTUNITY_KEYWORD_WEIGHT', 0.2),
        'freshness' => (float) env('OPPORTUNITY_FRESHNESS_WEIGHT', 0.1),
    ],

    // Embedding generation settings
    'embedding_batch_size' => (int) env('OPPORTUNITY_EMBEDDING_BATCH_SIZE', 10),
    'embedding_cache_ttl' => (int) env('OPPORTUNITY_EMBEDDING_CACHE_TTL', 3600),
    'query_embedding_cache_ttl' => (int) env('OPPORTUNITY_QUERY_EMBEDDING_CACHE_TTL', 1800),
    'vector_candidate_limit' => (int) env('OPPORTUNITY_VECTOR_CANDIDATE_LIMIT', 50),
    'duplicate_similarity_threshold' => (float) env('OPPORTUNITY_DUPLICATE_SIMILARITY', 0.92),

    // Fallback to keyword search if embedding API fails
    'enable_keyword_fallback' => (bool) env('OPPORTUNITY_KEYWORD_FALLBACK', true),
];
