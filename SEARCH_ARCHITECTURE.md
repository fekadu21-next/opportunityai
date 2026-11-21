# Search Architecture: Semantic + Keyword Hybrid Search

## Overview

The OpportunityAI search system uses a **hybrid search approach** that combines:
1. **Semantic Search** (using AI embeddings)
2. **Keyword Search** (using traditional SQL LIKE queries)
3. **NLP Service** (Natural Language Processing for query understanding)

This hybrid approach provides the best of both worlds:
- **Semantic**: Understands meaning and intent (e.g., "software engineer" ≈ "developer")
- **Keyword**: Ensures exact matches and precise filtering
- **NLP**: Extracts structured filters from natural language queries

---

## Component Architecture

```
User Query (e.g., "remote full stack developer jobs")
    ↓
┌─────────────────────────────────────────────────────────┐
│  1. OpportunitySearchController                          │
│     - Receives HTTP request with query parameters        │
│     - Passes to OpportunitySearchService                 │
└─────────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────────┐
│  2. OpportunitySearchService::search()                   │
│     - Main orchestrator that coordinates all search      │
│       components                                         │
└─────────────────────────────────────────────────────────┘
    ↓
    ├─→ 3a. NLPService::extractKeywords()
    │       - Parses natural language query
    │       - Extracts structured filters (category, degree, etc.)
    │       - Returns cleaned keywords
    │
    ├─→ 3b. SemanticSearchService::search()
    │       - Uses AI embeddings for semantic matching
    │       - Calls EmbeddingService to generate query embedding
    │       - Performs vector similarity search in database
    │
    └─→ 3c. OpportunitySearchService::buildQuery()
            - Builds traditional SQL keyword search
            - Applies filters with LIKE operators
            - Returns exact and partial matches
    ↓
┌─────────────────────────────────────────────────────────┐
│  4. Merge & Rank Results                                │
│     - Combines semantic and keyword results             │
│     - Calculates hybrid scores using weighted formula   │
│     - Ranks by relevance score                          │
└─────────────────────────────────────────────────────────┘
    ↓
Final Results (sorted by relevance)
```

---

## Detailed Component Breakdown

### 1. NLP Service (Natural Language Processing)

**File**: `app/Services/NLPService.php`

**Purpose**: Extracts structured filters from natural language queries.

**How it works**:
1. **Input**: Raw user query (e.g., "remote full stack developer jobs in germany")
2. **Processing**:
   - Normalizes text to lowercase
   - Maps Amharic terms to English equivalents
   - Extracts category (Job/Internship/Scholarship)
   - Extracts degree (Bachelor/Master/PhD)
   - Extracts funding type (Fully Funded/Partial)
   - Extracts location type (Remote/Onsite)
   - Extracts country from controlled list
   - Extracts study field (Computer Science, Engineering, etc.)
   - Performs typo corrections (e.g., "fullstack" → "full stack")
3. **Output**: Structured array with filters and cleaned keywords

**Example**:
```php
Input: "remote full stack developer jobs in germany"
Output: [
    'keywords' => 'full stack developer germany',
    'category' => 'Job',
    'country' => 'Germany',
    'location_type' => 'Remote',
    'degree' => null,
    'funding' => null,
    'study_field' => null,
]
```

---

### 2. Embedding Service (AI Vector Generation)

**File**: `app/Services/EmbeddingService.php`

**Purpose**: Converts text into numerical vectors (embeddings) using Google Gemini API.

**How it works**:
1. **Input**: Text string (e.g., "remote full stack developer position")
2. **Processing**:
   - Checks cache for existing embedding
   - Calls Google Gemini Embedding API
   - API returns 768-dimensional vector (for gemini-embedding-001)
   - Each dimension represents a semantic feature
3. **Output**: Array of 768 floating-point numbers

**Technical Details**:
- **Model**: `gemini-embedding-001`
- **Dimensions**: 768
- **Task Types**:
  - `RETRIEVAL_DOCUMENT`: For indexing opportunities
  - `RETRIEVAL_QUERY`: For search queries
- **Caching**: Embeddings are cached to reduce API calls
- **Rate Limiting**: Has failure caching to avoid repeated API failures

**Example**:
```php
Input: "Senior Software Engineer"
Output: [0.0234, -0.1234, 0.4567, ..., 0.7890] // 768 numbers
```

---

### 3. Opportunity Embedding Text Builder

**File**: `app/Services/OpportunityEmbeddingTextBuilder.php`

**Purpose**: Creates a rich text representation of an opportunity for embedding generation.

**How it works**:
1. **Input**: Opportunity model or array
2. **Processing**: Concatenates all relevant fields with labels:
   - Title (most important)
   - Description
   - Requirements
   - Opportunity Type
   - Study Field
   - Study Level/Degree
   - Location Type
   - Country
   - Eligibility
   - Benefits
   - Funding
   - Organization
   - Category
3. **Output**: Structured text string for embedding generation

**Example**:
```text
Title: Senior Software Engineer
Description: We are looking for a full stack developer...
Requirements: 5+ years experience with React and Node.js...
Opportunity Type: Job
Field: Computer Science
Study Level: Bachelor
Location Type: Remote
Location: United States
Eligibility: Open to international applicants...
Benefits: Competitive salary, health insurance...
Organization: Tech Corp
Category: Job
```

---

### 4. Semantic Search Service

**File**: `app/Services/SemanticSearchService.php`

**Purpose**: Performs vector similarity search using embeddings.

**How it works**:
1. **Input**: Query string, filters, limit, minimum similarity threshold
2. **Processing**:
   - Generates embedding for the query using EmbeddingService
   - Builds filtered SQL query (applies category, location, etc.)
   - Performs vector similarity search:
     - **PostgreSQL + pgvector**: Uses cosine distance operator (`<=>`)
     - **SQLite (tests)**: Uses PHP cosine similarity calculation
   - Filters results by minimum similarity threshold
   - Sorts by similarity score (descending)
3. **Output**: Collection of opportunities with similarity scores

**Vector Similarity Formula**:
```
Cosine Similarity = (A · B) / (||A|| × ||B||)

Where:
- A = Query embedding vector
- B = Opportunity embedding vector
- · = Dot product
- ||A|| = Magnitude of vector A
- ||B|| = Magnitude of vector B

Range: -1 to 1 (1 = identical, 0 = unrelated, -1 = opposite)
```

**SQL Example (PostgreSQL)**:
```sql
SELECT opportunities.*,
       (1 - (embedding <=> '[0.0234,-0.1234,...]'::vector)) as similarity_score
FROM opportunities
WHERE (1 - (embedding <=> '[0.0234,-0.1234,...]'::vector)) >= 0.55
ORDER BY embedding <=> '[0.0234,-0.1234,...]'::vector
LIMIT 50
```

---

### 5. Keyword Search Builder

**File**: `app/Services/OpportunitySearchService.php` (buildQuery method)

**Purpose**: Builds traditional SQL keyword search with LIKE operators.

**How it works**:
1. **Input**: Filters array with keywords and structured filters
2. **Processing**:
   - Expands technical terms (e.g., "developer" → ["developer", "development", "software engineer"])
   - Builds WHERE clauses with ILIKE (case-insensitive LIKE)
   - Searches across multiple fields:
     - Title
     - Description
     - Requirements
     - Study Field
     - Benefits
     - Category name
   - Applies structured filters (category, country, degree, etc.)
3. **Output**: Eloquent Builder with WHERE clauses

**Example SQL**:
```sql
SELECT * FROM opportunities
WHERE (title ILIKE '%full stack%' OR description ILIKE '%full stack%' OR ...)
  AND (title ILIKE '%developer%' OR description ILIKE '%developer%' OR ...)
  AND category_id IN (SELECT id FROM categories WHERE name = 'Job')
  AND location_type = 'remote'
ORDER BY trust_score DESC, created_at DESC
```

---

### 6. Result Merging & Ranking

**File**: `app/Services/OpportunitySearchService.php` (mergeAndRankResults method)

**Purpose**: Combines semantic and keyword results into a single ranked list.

**How it works**:
1. **Input**: Semantic results, keyword results, whether semantic was used
2. **Processing**:
   - Removes duplicates (by opportunity ID)
   - Calculates hybrid score for each opportunity:
     ```
     Hybrid Score = (Semantic Score × 0.7) +
                    (Keyword Score × 0.2) +
                    (Freshness Score × 0.1)
     ```
   - **Semantic Score**: From vector similarity (0-1)
   - **Keyword Score**: 1.0 if in keyword results, 0.6 if only in semantic
   - **Freshness Score**: Based on creation date (newer = higher)
3. **Output**: Sorted collection by hybrid score (descending)

**Example**:
```php
Opportunity A:
- Semantic Score: 0.85
- In Keyword Results: Yes
- Days Old: 10
- Hybrid Score: (0.85 × 0.7) + (1.0 × 0.2) + (0.97 × 0.1) = 0.895

Opportunity B:
- Semantic Score: 0.75
- In Keyword Results: No
- Days Old: 100
- Hybrid Score: (0.75 × 0.7) + (0.6 × 0.2) + (0.73 × 0.1) = 0.733

Result: Opportunity A ranks higher than B
```

---

## Complete Search Flow Example

### User Query: "remote full stack developer jobs"

#### Step 1: Controller Receives Request
```php
// OpportunitySearchController
$queryStr = "remote full stack developer jobs";
$contextCategory = null;
$contextType = null;
$extraFilters = ['location_type' => 'remote'];
```

#### Step 2: NLP Service Parses Query
```php
// NLPService::extractKeywords()
Input: "remote full stack developer jobs"
Output: [
    'keywords' => 'full stack developer',
    'category' => 'Job',
    'country' => null,
    'degree' => null,
    'location_type' => 'Remote',
    'funding' => null,
    'study_field' => null,
]
```

#### Step 3: Resolve Filters
```php
// OpportunitySearchService::resolveFilters()
$filters = [
    'keywords' => 'full stack developer',
    'category' => 'Job', // Preserved because user explicitly said "jobs"
    'country_scope' => null,
    'degree' => null,
    'location_type' => 'Remote',
    'study_field' => null,
    'funding' => null,
]
```

#### Step 4: Semantic Search
```php
// SemanticSearchService::search()
$queryEmbedding = EmbeddingService::generateEmbedding(
    "remote full stack developer jobs",
    EmbeddingService::TASK_QUERY
);
// Returns: [0.0234, -0.1234, ..., 0.7890] (768 dimensions)

// Build filtered query
$query = Opportunity::where('category.name', 'Job')
                   ->where('location_type', 'remote')
                   ->whereNotNull('embedding');

// Perform vector search
$semanticResults = $query->orderByRaw('embedding <=> ?::vector', [$queryEmbedding])
                       ->limit(50)
                       ->get();
// Returns opportunities with similarity scores
```

#### Step 5: Keyword Search
```php
// OpportunitySearchService::buildQuery()
$query = Opportunity::where('category.name', 'Job')
                   ->where('location_type', 'remote')
                   ->where(function($q) {
                       $q->where('title', 'ILIKE', '%full stack%')
                         ->orWhere('title', 'ILIKE', '%fullstack%')
                         ->orWhere('title', 'ILIKE', '%full-stack%')
                         ->orWhere('description', 'ILIKE', '%full stack%')
                         ->orWhere('title', 'ILIKE', '%developer%')
                         ->orWhere('title', 'ILIKE', '%development%')
                         ->orWhere('title', 'ILIKE', '%software engineer%');
                   });

$keywordResults = $query->limit(20)->get();
```

#### Step 6: Merge & Rank
```php
// OpportunitySearchService::mergeAndRankResults()
$merged = $semanticResults->concat($keywordResults);
$scored = $merged->unique('id')->map(function($opp) {
    $semanticScore = $opp->similarity_score ?? 0;
    $keywordScore = in_array($opp->id, $keywordIds) ? 1.0 : 0.6;
    $freshnessScore = max(0, 1 - ($daysOld / 365));

    $opp->hybrid_score = ($semanticScore × 0.7) +
                         ($keywordScore × 0.2) +
                         ($freshnessScore × 0.1);
    return $opp;
});

$finalResults = $scored->sortByDesc('hybrid_score')->take(20);
```

#### Step 7: Return Results
```php
return [
    'source' => 'semantic_database',
    'status' => 'ok',
    'count' => 20,
    'data' => $finalResults,
    'semantic_search_used' => true,
];
```

---

## Key Design Decisions

### 1. Why Hybrid Search?

**Semantic alone**:
- ✅ Understands meaning and intent
- ✅ Finds relevant results even with different wording
- ❌ May miss exact matches
- ❌ Requires embeddings for all opportunities

**Keyword alone**:
- ✅ Precise exact matches
- ✅ Fast and predictable
- ❌ Misses semantically similar results
- ❌ Sensitive to spelling and word choice

**Hybrid approach**:
- ✅ Best of both worlds
- ✅ Semantic for relevance
- ✅ Keyword for precision
- ✅ Graceful fallback if embedding API fails

### 2. Why Different Similarity Thresholds?

**Typed search**: 0.55 (relaxed)
- Natural language queries vary widely
- We want to find "close enough" matches
- Better to show more results than miss relevant ones

**Browse pages**: 0.0 (no threshold)
- Already filtered by category/degree/scope in SQL
- Embeddings only rank, don't filter
- Ensures all filtered opportunities are shown

**Exact similarity**: 0.7 (strict)
- Used for duplicate detection
- Used for "find similar" feature
- Higher threshold for precise matching

### 3. Why Category Filter Preservation?

**Problem**: "software engineering internships" parsed to category=Internship + study_field=Engineering
- If we drop category filter, we might show jobs instead of internships
- User explicitly said "internships" → should honor that

**Solution**: Check if user explicitly mentioned category terms
- If yes → keep category filter
- If no → drop category filter for broader search

### 4. Why Technical Term Expansion?

**Problem**: User searches for "developer" but opportunity says "software engineer"
- Keyword search would miss this match
- Semantic search would find it, but keyword adds precision

**Solution**: Expand technical terms in keyword search
- "developer" → ["developer", "development", "software engineer", "engineering", "programming"]
- "react" → ["react", "reactjs", "react.js"]
- Improves recall without sacrificing precision

---

## Configuration

**File**: `config/opportunity.php`

```php
// Semantic search enabled/disabled
'semantic_search_enabled' => true,

// Minimum similarity thresholds
'min_similarity_threshold' => 0.7,      // Exact matches
'typed_min_similarity' => 0.55,         // User-typed queries
'browse_min_similarity' => 0.0,         // Browse pages

// Hybrid search weights (must sum to 1.0)
'search_weights' => [
    'semantic' => 0.7,  // 70% semantic relevance
    'keyword' => 0.2,   // 20% keyword match
    'freshness' => 0.1, // 10% recency
],

// Embedding settings
'embedding_cache_ttl' => 3600,          // 1 hour
'query_embedding_cache_ttl' => 86400,   // 24 hours
'query_embedding_fail_ttl' => 30,        // 30 seconds
'vector_candidate_limit' => 50,

// Live discovery
'live_discovery_max_queries' => 4,
'live_discovery_per_query' => 2,
```

---

## Performance Considerations

### 1. Caching Strategy
- **Query embeddings**: Cached for 24 hours (same query = same embedding)
- **Document embeddings**: Cached for 1 hour (opportunity data changes less often)
- **Failure caching**: 30 seconds (avoids retrying failed API calls)

### 2. Database Indexes
- `embedding` column (for vector search)
- `status` + `deadline_status` (for active filtering)
- `trust_score` + `verification_status` (for quality ranking)
- `ethiopian_eligibility` (for audience filtering)

### 3. Query Optimization
- Limit candidates to 50 before vector similarity calculation
- Use `limit` early in queries to reduce dataset size
- Apply structured filters before vector search (reduces search space)

### 4. Fallback Strategy
- If embedding API fails → fall back to keyword search
- If semantic search returns no results → use fallback query
- If still not enough results → trigger web discovery

---

## Troubleshooting

### Problem: Internships showing in job search results
**Cause**: Category filter being removed during semantic search
**Solution**: Check if user explicitly mentioned category terms and preserve filter

### Problem: No results for technical terms
**Cause**: Technical terms being removed as stopwords
**Solution**: Preserve technical terms in NLP keyword cleaning

### Problem: Slow search performance
**Cause**: Too many candidates in vector search
**Solution**: Reduce `vector_candidate_limit` or add more filters

### Problem: Missing relevant results
**Cause**: Similarity threshold too high
**Solution**: Lower `typed_min_similarity` to 0.5 or 0.45

### Problem: Poor result ranking
**Cause**: Weights not optimized for your use case
**Solution**: Adjust `search_weights` based on testing

---

## Future Improvements

1. **Learn-to-rank**: Use machine learning to optimize ranking weights
2. **Query expansion**: Automatically expand queries with related terms
3. **Personalization**: Use user profile to personalize rankings
4. **A/B testing**: Test different threshold and weight configurations
5. **Analytics**: Track which results users click to improve ranking
6. **Hybrid ANN**: Use Approximate Nearest Neighbor for faster vector search
