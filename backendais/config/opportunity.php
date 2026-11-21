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
    'min_results_threshold' => (int) env('OPPORTUNITY_MIN_RESULTS', 3),

    // Default target year used when generating search queries
    'discovery_year' => (int) env('OPPORTUNITY_DISCOVERY_YEAR', (new DateTimeImmutable())->modify('+1 year')->format('Y')),

    // How many queries a single discovery run may execute
    'max_queries_per_run' => (int) env('OPPORTUNITY_MAX_QUERIES_PER_RUN', 20),

    // Per-strategy share of the query budget (percent, priority order).
    // Trusted sources are the strongest signal, so they get the largest share.
    'strategy_budgets' => [
        'trusted_source' => 25,
        'global' => 25,
        'job_board' => 20,
        'africa' => 12,
        'ethiopia' => 9,
        'field' => 9,
    ],

    // How many candidate URLs to keep per query
    'max_candidates_per_query' => (int) env('OPPORTUNITY_MAX_CANDIDATES_PER_QUERY', 8),
    // Max results pulled from the search API per query
    'search_results_per_query' => (int) env('OPPORTUNITY_SEARCH_RESULTS_PER_QUERY', 12),

    // Job boards with individual, scrape-friendly job postings targeted by the
    // job_board discovery strategy (comma-separated in .env).
    'job_boards' => env('OPPORTUNITY_JOB_BOARDS')
        ? array_map('trim', explode(',', env('OPPORTUNITY_JOB_BOARDS')))
        : ['weworkremotely.com', 'remote.co', 'jobs.lever.co', 'boards.greenhouse.io', 'apply.workable.com', 'remoteok.com', 'wellfound.com'],

    // Webpage fetch timeouts (seconds)
    'fetch_timeout' => (int) env('OPPORTUNITY_FETCH_TIMEOUT', 10),
    'fetch_connect_timeout' => (int) env('OPPORTUNITY_FETCH_CONNECT_TIMEOUT', 5),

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
    // Lowered to 20 to show more opportunities while still filtering out very low trust scores
    'min_trust_score' => (int) env('OPPORTUNITY_MIN_TRUST_SCORE', 20),

    // Domains whose career sites aggressively block automated crawling
    // (403 / robots.txt). Candidate URLs from these hosts are skipped before the
    // expensive AI extraction step so a discovery run doesn't waste every request
    // on pages it can never read. Matched by exact host or any subdomain.
    'blocked_fetch_domains' => env('OPPORTUNITY_BLOCKED_FETCH_DOMAINS')
        ? array_map('trim', explode(',', env('OPPORTUNITY_BLOCKED_FETCH_DOMAINS')))
        : [
            'undp.org', 'un.org', 'who.int', 'unicef.org', 'worldbank.org',
            'wfp.org', 'unhcr.org', 'ilo.org', 'unesco.org',
            'linkedin.com', 'indeed.com', 'glassdoor.com', 'ziprecruiter.com',
            'monster.com', 'careerbuilder.com',
        ],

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

    // Minimum similarity threshold for typed-search vector matches (0.0 to 1.0).
    // This is the strict gate used by fuzzy matches elsewhere (e.g. findSimilar).
    // Lowered to 0.6 to show more opportunities while maintaining relevance
    'min_similarity_threshold' => (float) env('OPPORTUNITY_MIN_SIMILARITY', 0.6),

    // Minimum similarity for user-typed search queries. A relaxed gate so natural
    // language queries still surface relevant-but-not-a-perfect-match rows
    // (cosine ~0.55 shows clear topical relevance with the query-embedding model).
    // Lowered to 0.45 to show more opportunities for user searches
    'typed_min_similarity' => (float) env('OPPORTUNITY_TYPED_MIN_SIMILARITY', 0.45),

    // Minimum similarity for technical role queries (developer, engineer, etc.)
    // to prevent unrelated roles with marginal similarity from contaminating results
    // Lowered to 0.45 to show more technical opportunities
    'technical_min_similarity' => (float) env('OPPORTUNITY_TECHNICAL_MIN_SIMILARITY', 0.45),

    // Minimum similarity for business/field-specific queries (accounting, finance, etc.)
    // Higher threshold to avoid irrelevant results for field-specific searches
    // Lowered to 0.55 to show more field-specific opportunities
    'business_min_similarity' => (float) env('OPPORTUNITY_BUSINESS_MIN_SIMILARITY', 0.55),

    // Browse/hover pages (category + type, no typed text) already hard-filter in
    // SQL, so embeddings only need to RANK those rows. 0.0 ranks every filtered
    // row instead of dropping relevant ones below the typed-search threshold.
    'browse_min_similarity' => (float) env('OPPORTUNITY_BROWSE_MIN_SIMILARITY', 0.0),

    // Hybrid search weights (must sum to 1.0)
    // Adjusted to give more weight to semantic search for better relevance
    'search_weights' => [
        'semantic' => (float) env('OPPORTUNITY_SEMANTIC_WEIGHT', 0.75),
        'keyword' => (float) env('OPPORTUNITY_KEYWORD_WEIGHT', 0.15),
        'freshness' => (float) env('OPPORTUNITY_FRESHNESS_WEIGHT', 0.1),
    ],

    // Embedding generation settings
    'embedding_batch_size' => (int) env('OPPORTUNITY_EMBEDDING_BATCH_SIZE', 10),
    'embedding_cache_ttl' => (int) env('OPPORTUNITY_EMBEDDING_CACHE_TTL', 3600),
    'query_embedding_cache_ttl' => (int) env('OPPORTUNITY_QUERY_EMBEDDING_CACHE_TTL', 86400),
    // How long to remember a failed query embedding (e.g. Gemini 429 rate limit)
    // so the same query fails fast instead of retrying the API on every request.
    'query_embedding_fail_ttl' => (int) env('OPPORTUNITY_QUERY_EMBEDDING_FAIL_TTL', 30),
    'vector_candidate_limit' => (int) env('OPPORTUNITY_VECTOR_CANDIDATE_LIMIT', 50),
    'duplicate_similarity_threshold' => (float) env('OPPORTUNITY_DUPLICATE_SIMILARITY', 0.92),

    // Fallback to keyword search if embedding API fails
    'enable_keyword_fallback' => (bool) env('OPPORTUNITY_KEYWORD_FALLBACK', true),

    // When a user search triggers web discovery, run it synchronously inline so
    // results can surface without a background queue worker running. Set to false
    // to dispatch discovery through the queue instead.
    // Keep as true to show all results immediately after discovery completes
    'sync_user_discovery' => (bool) env('OPPORTUNITY_SYNC_USER_DISCOVERY', true),

    // Live (user-triggered) discovery budget. Every candidate URL schedules a
    // Gemini extraction job, so keeping these small avoids exhausting the free
    // embedding/extraction quota on a single search. The scheduled
    // `opportunities:discover` run uses the full strategy budget instead.
    'live_discovery_max_queries' => (int) env('OPPORTUNITY_LIVE_DISCOVERY_MAX_QUERIES', 3),
    'live_discovery_per_query' => (int) env('OPPORTUNITY_LIVE_DISCOVERY_PER_QUERY', 2),
];
