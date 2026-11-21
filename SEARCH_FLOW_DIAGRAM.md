# Search Flow Diagram

## Visual Representation of the Hybrid Search System

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          USER SEARCH REQUEST                               │
│                     "remote full stack developer jobs"                      │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchController::index()                                       │
│  - Receives HTTP request                                                   │
│  - Extracts query parameters:                                               │
│    • q = "remote full stack developer jobs"                                │
│    • remote = true                                                         │
│    • category = null                                                       │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchService::search()                                        │
│  - Main orchestrator                                                       │
│  - Coordinates all search components                                       │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  NLP Service     │   │ Semantic Search  │   │ Keyword Search   │
│  (Query Parsing) │   │  (AI Embeddings) │   │  (SQL LIKE)      │
└──────────────────┘   └──────────────────┘   └──────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  NLP Service::extractKeywords()                                             │
│                                                                             │
│  Input:  "remote full stack developer jobs"                                 │
│                                                                             │
│  Processing:                                                                │
│  1. Normalize to lowercase                                                  │
│  2. Extract category: "job" → category = "Job"                              │
│  3. Extract location: "remote" → location_type = "Remote"                  │
│  4. Clean keywords: remove stopwords, preserve technical terms              │
│  5. Typos: "fullstack" → "full stack"                                      │
│                                                                             │
│  Output:                                                                    │
│  {                                                                          │
│    keywords: "full stack developer",                                        │
│    category: "Job",                                                         │
│    location_type: "Remote",                                                 │
│    country: null,                                                          │
│    degree: null,                                                           │
│    study_field: null                                                       │
│  }                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchService::resolveFilters()                                │
│                                                                             │
│  Combines NLP output with extra filters:                                    │
│  - NLP category: "Job"                                                     │
│  - NLP location_type: "Remote"                                              │
│  - Extra filter: location_type = "remote" (from URL param)                 │
│                                                                             │
│  Final filters:                                                             │
│  {                                                                          │
│    keywords: "full stack developer",                                        │
│    category: "Job",         // Explicitly mentioned → preserved            │
│    location_type: "Remote",  // From both NLP and URL                      │
│    country_scope: null,                                                     │
│    degree: null,                                                           │
│    study_field: null                                                       │
│  }                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 │                               │
                 ▼                               ▼
┌──────────────────────────┐       ┌──────────────────────────┐
│  Semantic Search Path    │       │  Keyword Search Path     │
└──────────────────────────┘       └──────────────────────────┘
                 │                               │
                 ▼                               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  SemanticSearchService::search()                                            │
│                                                                             │
│  Step 1: Generate Query Embedding                                           │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ EmbeddingService::generateEmbedding()                               │  │
│  │                                                                       │  │
│  │ Input: "remote full stack developer jobs"                           │  │
│  │                                                                       │  │
│  │ Check cache:                                                          │  │
│  │ - Key: "query_embedding:gemini-embedding-001|768|QUERY|..."          │  │
│  │ - If cached → return immediately                                     │  │
│  │ - If not cached → call API                                          │  │
│  │                                                                       │  │
│  │ Call Gemini API:                                                      │  │
│  │ POST https://generativelanguage.googleapis.com/v1beta/              │  │
│  │      models/gemini-embedding-001:embedContent                      │  │
│  │                                                                       │  │
│  │ Payload:                                                              │  │
│  │ {                                                                     │  │
│  │   "content": {"parts": [{"text": "..."}]},                          │  │
│  │   "taskType": "RETRIEVAL_QUERY",                                     │  │
│  │   "outputDimensionality": 768                                       │  │
│  │ }                                                                     │  │
│  │                                                                       │  │
│  │ Response:                                                             │  │
│  │ {                                                                     │  │
│  │   "embedding": {                                                      │  │
│  │     "values": [0.0234, -0.1234, 0.4567, ..., 0.7890]               │  │
│  │   }                                                                   │  │
│  │ }                                                                     │  │
│  │                                                                       │  │
│  │ Cache result for 24 hours                                            │  │
│  │                                                                       │  │
│  │ Output: [0.0234, -0.1234, 0.4567, ..., 0.7890] (768 numbers)       │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  Step 2: Build Filtered Query                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ buildFilteredQuery($filters)                                         │  │
│  │                                                                       │  │
│  │ SQL:                                                                  │  │
│  │ SELECT * FROM opportunities                                          │  │
│  │ WHERE status = 'active'                                               │  │
│  │   AND verification_status != 'suspicious'                            │  │
│  │   AND ethiopian_eligibility != 'not_eligible'                        │  │
│  │   AND deadline_status != 'expired'                                   │  │
│  │   AND (deadline IS NULL OR deadline >= NOW())                        │  │
│  │   AND embedding IS NOT NULL                                          │  │
│  │   AND category_id IN (SELECT id FROM categories WHERE name = 'Job')  │  │
│  │   AND location_type = 'remote'                                       │  │
│  │                                                                       │  │
│  │ WITH: category, country, organization                                │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  Step 3: Perform Vector Similarity Search                                   │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ performVectorSearch($query, $queryEmbedding, $limit, $minSimilarity) │  │
│  │                                                                       │  │
│  │ PostgreSQL + pgvector:                                                │  │
│  │ SELECT opportunities.*,                                              │  │
│  │        (1 - (embedding <=> '[0.0234,-0.1234,...]'::vector))          │  │
│  │        as similarity_score                                            │  │
│  │ FROM opportunities                                                   │  │
│  │ WHERE (1 - (embedding <=> '[0.0234,-0.1234,...]'::vector)) >= 0.55  │
│  │ ORDER BY embedding <=> '[0.0234,-0.1234,...]'::vector               │  │
│  │ LIMIT 50                                                             │  │
│  │                                                                       │  │
│  │ Cosine Distance (<=>):                                                │  │
│  │ - Measures angle between vectors                                      │  │
│  │ - 0 = identical, 1 = orthogonal, 2 = opposite                        │  │
│  │ - We convert to similarity: 1 - distance                            │  │
│  │                                                                       │  │
│  │ SQLite (tests):                                                      │  │
│  │ - Fetch candidates with SQL                                          │  │
│  │ - Calculate cosine similarity in PHP                                │  │
│  │ - Filter by minSimilarity (0.55)                                    │  │
│  │ - Sort by similarity score                                           │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  Output: Collection of opportunities with similarity scores                 │
│  [                                                                          │
│    {id: 1, title: "Senior Software Engineer", similarity_score: 0.85},    │
│    {id: 2, title: "Full Stack Developer", similarity_score: 0.78},       │
│    {id: 3, title: "React Developer", similarity_score: 0.72}             │
│  ]                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchService::buildQuery()                                     │
│                                                                             │
│  Build keyword search with technical term expansion:                        │
│                                                                             │
│  Keywords: "full stack developer"                                           │
│                                                                             │
│  Expanded terms:                                                            │
│  - "full stack" → ["fullstack", "full stack", "full-stack"]                │
│  - "developer" → ["developer", "development", "software engineer",         │
│                   "engineering", "programming"]                             │
│                                                                             │
│  SQL:                                                                      │
│  SELECT * FROM opportunities                                                │
│  WHERE status = 'active'                                                   │
│    AND verification_status != 'suspicious'                                  │
│    AND ethiopian_eligibility != 'not_eligible'                              │
│    AND deadline_status != 'expired'                                         │
│    AND (deadline IS NULL OR deadline >= NOW())                              │
│    AND category_id IN (SELECT id FROM categories WHERE name = 'Job')        │
│    AND location_type = 'remote'                                             │
│    AND (                                                                   │
│      title ILIKE '%fullstack%' OR                                           │
│      title ILIKE '%full stack%' OR                                          │
│      title ILIKE '%full-stack%' OR                                          │
│      description ILIKE '%full stack%' OR                                    │
│      requirements ILIKE '%full stack%' OR                                   │
│      study_field ILIKE '%full stack%' OR                                   │
│      benefits ILIKE '%full stack%' OR                                       │
│      category.name ILIKE '%full stack%' OR                                 │
│      title ILIKE '%developer%' OR                                           │
│      title ILIKE '%development%' OR                                        │
│      title ILIKE '%software engineer%' OR                                   │
│      title ILIKE '%engineering%' OR                                         │
│      title ILIKE '%programming%' OR                                        │
│      ... (search all fields for all expanded terms)                        │
│    )                                                                       │
│  ORDER BY ethiopian_eligibility ASC (eligible first)                       │
│           trust_score DESC                                                 │
│           created_at DESC                                                  │
│  LIMIT 20                                                                  │
│                                                                             │
│  Output: Collection of opportunities (no similarity scores)                  │
│  [                                                                          │
│    {id: 1, title: "Senior Software Engineer"},                             │
│    {id: 2, title: "Full Stack Developer"},                                │
│    {id: 4, title: "Software Development Lead"}                             │
│  ]                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchService::mergeAndRankResults()                            │
│                                                                             │
│  Merge semantic and keyword results:                                       │
│                                                                             │
│  Semantic Results:                                                         │
│  [                                                                          │
│    {id: 1, similarity_score: 0.85},                                        │
│    {id: 2, similarity_score: 0.78},                                        │
│    {id: 3, similarity_score: 0.72}                                         │
│  ]                                                                          │
│                                                                             │
│  Keyword Results:                                                           │
│  [                                                                          │
│    {id: 1},  // In both semantic and keyword                               │
│    {id: 2},  // In both semantic and keyword                               │
│    {id: 4}   // Only in keyword (no embedding)                             │
│  ]                                                                          │
│                                                                             │
│  Merge and deduplicate:                                                     │
│  [                                                                          │
│    {id: 1, similarity_score: 0.85, in_keyword: true},                      │
│    {id: 2, similarity_score: 0.78, in_keyword: true},                      │
│    {id: 3, similarity_score: 0.72, in_keyword: false},                     │
│    {id: 4, similarity_score: null, in_keyword: true}                       │
│  ]                                                                          │
│                                                                             │
│  Calculate hybrid scores:                                                   │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Opportunity 1:                                                       │  │
│  │ - Semantic Score: 0.85 × 0.7 = 0.595                                 │  │
│  │ - Keyword Score: 1.0 × 0.2 = 0.2 (in keyword results)              │  │
│  │ - Freshness Score: 0.97 × 0.1 = 0.097 (10 days old)                 │  │
│  │ - Hybrid Score: 0.595 + 0.2 + 0.097 = 0.892                        │  │
│  │                                                                       │  │
│  │ Opportunity 2:                                                       │  │
│  │ - Semantic Score: 0.78 × 0.7 = 0.546                                 │  │
│  │ - Keyword Score: 1.0 × 0.2 = 0.2 (in keyword results)              │  │
│  │ - Freshness Score: 0.95 × 0.1 = 0.095 (20 days old)                 │  │
│  │ - Hybrid Score: 0.546 + 0.2 + 0.095 = 0.841                        │  │
│  │                                                                       │  │
│  │ Opportunity 3:                                                       │  │
│  │ - Semantic Score: 0.72 × 0.7 = 0.504                                 │  │
│  │ - Keyword Score: 0.6 × 0.2 = 0.12 (not in keyword results)          │  │
│  │ - Freshness Score: 0.89 × 0.1 = 0.089 (50 days old)                 │  │
│  │ - Hybrid Score: 0.504 + 0.12 + 0.089 = 0.713                       │  │
│  │                                                                       │  │
│  │ Opportunity 4:                                                       │  │
│  │ - Semantic Score: 0 × 0.7 = 0 (no embedding)                         │  │
│  │ - Keyword Score: 1.0 × 0.2 = 0.2 (in keyword results)              │  │
│  │ - Freshness Score: 0.91 × 0.1 = 0.091 (30 days old)                 │  │
│  │ - Hybrid Score: 0 + 0.2 + 0.091 = 0.291                            │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  Sort by hybrid score (descending):                                         │
│  [                                                                          │
│    {id: 1, hybrid_score: 0.892},    // Highest relevance                   │
│    {id: 2, hybrid_score: 0.841},    // Second highest                      │
│    {id: 3, hybrid_score: 0.713},    // Semantic-only, still relevant       │
│    {id: 4, hybrid_score: 0.291}     // Keyword-only, lower relevance       │
│  ]                                                                          │
│                                                                             │
│  Take top 20 results                                                       │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  OpportunitySearchService::presentResults()                                 │
│                                                                             │
│  Format results for API response:                                           │
│  - Add relevance_score (rounded to 4 decimals)                              │
│  - Add similarity_score (if available)                                      │
│  - Remove embedding vectors (never expose to client)                        │
│  - Include deadline_passed and has_deadline derived attributes              │
│                                                                             │
│  Output:                                                                    │
│  [                                                                          │
│    {                                                                      │
│      id: 1,                                                                │
│      title: "Senior Software Engineer",                                    │
│      description: "...",                                                   │
│      category: {name: "Job"},                                              │
│      country: {name: "United States"},                                     │
│      organization: {name: "Tech Corp"},                                    │
│      location_type: "remote",                                              │
│      deadline: "2026-12-31",                                              │
│      deadline_passed: false,                                               │
│      has_deadline: true,                                                   │
│      similarity_score: 0.85,                                               │
│      relevance_score: 0.892                                               │
│    },                                                                     │
│    ...                                                                    │
│  ]                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Return to Controller                                                       │
│                                                                             │
│  Response:                                                                  │
│  {                                                                          │
│    source: "semantic_database",                                             │
│    status: "ok",                                                           │
│    count: 20,                                                              │
│    data: [...],                                                            │
│    semantic_search_used: true,                                             │
│    searching_sources: false                                                │
│  }                                                                          │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Frontend Displays Results                                                   │
│  - Sort by relevance_score                                                  │
│  - Show similarity badge if high (>0.7)                                     │
│  - Display opportunity cards with all details                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Key Insights from the Flow

### 1. Parallel Execution
- **NLP parsing** happens first to extract filters
- **Semantic search** and **keyword search** run in parallel
- Both use the same filters for consistency

### 2. Embedding Generation
- Query embeddings are cached for 24 hours
- Same query = same embedding = no API call
- Failure caching prevents retrying failed API calls

### 3. Vector Similarity
- Uses cosine distance (angle between vectors)
- PostgreSQL pgvector for production (fast)
- PHP calculation for tests (portable)
- Threshold filtering ensures minimum relevance

### 4. Technical Term Expansion
- "developer" matches "software engineer", "development", etc.
- Improves recall without sacrificing precision
- Applied only in keyword search (semantic already handles this)

### 5. Result Merging
- Deduplicates by opportunity ID
- Semantic-only results get lower keyword weight (0.6 vs 1.0)
- Freshness score favors newer opportunities
- Final ranking balances relevance, precision, and recency

### 6. Category Filter Preservation
- User explicitly says "jobs" → category filter kept
- User doesn't mention category → filter dropped for broader search
- Prevents cross-category contamination (internships in job searches)

### 7. Fallback Strategy
- If embedding API fails → keyword search only
- If semantic returns no results → fallback query
- If still insufficient → trigger web discovery
- Always returns results, never empty response

---

## Performance Optimizations

### 1. Early Filtering
- Apply category, location, and status filters BEFORE vector search
- Reduces the search space from thousands to hundreds
- Vector similarity calculated on smaller dataset

### 2. Candidate Limiting
- Fetch only 50 candidates for vector similarity
- Calculate similarity on these 50 only
- Take top 20 from ranked results

### 3. Caching Strategy
- Query embeddings: 24 hours (rarely change)
- Document embeddings: 1 hour (change occasionally)
- Failures: 30 seconds (avoid retry loops)

### 4. Database Indexes
- Index on embedding column (for vector search)
- Composite indexes on status + deadline_status
- Index on trust_score + verification_status
- Index on ethiopian_eligibility

---

## Why This Architecture Works

### 1. Best of Both Worlds
- **Semantic**: Finds "software engineer" when user searches "developer"
- **Keyword**: Ensures exact matches for specific terms
- **Hybrid**: Ranks by both meaning and precision

### 2. Graceful Degradation
- If embedding API fails → keyword search still works
- If no embeddings exist → keyword search covers gaps
- If vector search is slow → candidate limiting keeps it fast

### 3. User Intent Preservation
- NLP extracts what the user actually wants
- Category filter preservation honors explicit mentions
- Technical term expansion improves matching

### 4. Scalability
- Caching reduces API calls
- Candidate limiting reduces computation
- Indexes speed up database queries
- Parallel execution reduces latency

### 5. Relevance Quality
- Semantic search understands meaning
- Keyword search ensures precision
- Hybrid scoring balances both
- Freshness score keeps results current
