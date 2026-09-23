# OpportunityAI - Hybrid Semantic Search Implementation (FREE Gemini API)

## 🎯 Implementation Summary

Successfully upgraded the OpportunityAI platform from keyword-based search to a **hybrid semantic search system** using **Google's FREE Gemini embedding API**, PostgreSQL + pgvector, while preserving all existing validation logic and exact database filtering.

**🆕 FREE API:** Now uses Google Gemini `gemini-embedding-001` which is completely FREE with no payment required!

---

## 📋 A. Files Changed

### New Files Created:
1. **`backendais/app/Services/EmbeddingService.php`** - Gemini embedding API integration
2. **`backendais/app/Services/OpportunityEmbeddingTextBuilder.php`** - Semantic text construction
3. **`backendais/app/Services/SemanticSearchService.php`** - Vector similarity search
4. **`backendais/app/Jobs/GenerateOpportunityEmbedding.php`** - Async embedding generation
5. **`backendais/app/Console/Commands/GenerateOpportunityEmbeddings.php`** - Backfill command
6. **`backendais/database/migrations/2026_08_28_100000_add_embeddings_to_opportunities_table.php`** - Database schema
7. **`backendais/tests/Feature/SemanticSearchTest.php`** - Comprehensive test suite

### Modified Files:
1. **`backendais/config/services.php`** - Added Gemini configuration
2. **`backendais/config/opportunity.php`** - Added semantic search configuration
3. **`backendais/app/Models/Opportunity.php`** - Added embedding fields and casts
4. **`backendais/app/Services/OpportunityPipelineService.php`** - Integrated embedding generation
5. **`backendais/app/Services/OpportunitySearchService.php`** - Added hybrid search logic
6. **`backendais/app/Http/Controllers/Api/OpportunityController.php`** - Added similar opportunities endpoint
7. **`backendais/routes/api.php`** - Added similar opportunities route

---

## 🗄️ B. Database Changes

### New Columns Added to `opportunities` table:
```sql
-- Vector embedding column (dimension matches Gemini embedding model)
embedding vector(768) -- gemini-embedding-001 produces 768 dimensions

-- Embedding metadata for versioning
embedding_model VARCHAR(255)
embedding_version VARCHAR(50) DEFAULT '1.0'
embedding_generated_at TIMESTAMP

-- Indexes for performance
CREATE INDEX opportunities_embedding_cosine_idx ON opportunities USING hnsw (embedding vector_cosine_ops);
```

> Note: The index uses **HNSW** (preferred) with an IVFFlat fallback if HNSW isn't available. There are no GIN full-text indexes — the embedding column is a dedicated pgvector `vector(768)` column and the semantic search is pure vector similarity, with keyword fallback via ILIKE at the application layer.

### PostgreSQL Extension:
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### Key Features:
- **Vector Type**: Uses pgvector's native vector type for embeddings
- **HNSW Index**: Optimized for fast approximate similarity search
- **Versioning**: Tracks embedding model and version for future compatibility
- **Nullable**: Embeddings are optional to support graceful degradation

---

## 🔄 C. Embedding Flow

### Opportunity Ingestion Flow:
```
WEB DISCOVERY
    ↓
Search API / existing discovery
    ↓
Candidate opportunity URL
    ↓
WebPageFetcher (downloads HTML)
    ↓
Gemini AI Extraction (structured data)
    ↓
OpportunityValidationPipeline
    ├─→ EligibilityService (Ethiopian eligibility)
    ├─→ OfficialSourceVerifier (organization verification)
    ├─→ ApplicationVerifier (URL-level verification)
    ├─→ ApplyButtonVerifier (HTML-level verification)
    ├─→ FraudDetectionService (fraud scoring)
    ├─→ TrustScoreService (trust calculation)
    └─→ DuplicateService (duplicate detection)
    ↓
Valid Opportunity (status = active, verification != suspicious)
    ↓
OpportunityEmbeddingTextBuilder (builds semantic text)
    ├─→ Title
    ├─→ Description
    ├─→ Requirements
    ├─→ Opportunity Type
    ├─→ Study Field
    ├─→ Study Level
    ├─→ Eligibility
    ├─→ Benefits
    ├─→ Funding
    ├─→ Organization
    └─→ Category
    ↓
EmbeddingService (generates vector via Gemini FREE API)
    ↓
PostgreSQL (stores embedding + metadata)
    ├─→ embedding column (vector)
    ├─→ embedding_model (string)
    ├─→ embedding_version (string)
    └─→ embedding_generated_at (timestamp)
    ↓
AVAILABLE FOR SEMANTIC SEARCH
```

### Example Semantic Text:
```
Title: Machine Learning Internship

Description: Three-month internship for university students interested in
machine learning and artificial intelligence.

Requirements: Computer Science, Software Engineering, AI or Data Science students.
Python experience preferred.

Opportunity Type: Internship

Field: Artificial Intelligence

Study Level: Bachelor

Eligibility: University students

Benefits: Monthly stipend, mentorship, and potential full-time offer

Funding: Fully Funded

Organization: Tech Company

Category: Internship
```

---

## 🔍 D. Search Flow

### User Search Journey:
```
User Query: "AI internships for computer science students"
    ↓
NLPService (extracts structured filters)
    ├─→ keywords: "computer science students"
    ├─→ category: "Internship"
    ├─→ study_field: "Computer Science"
    └─→ trusted_sources: []
    ↓
SEMANTIC SEARCH (if enabled)
    ↓
Query Embedding Generation
    ├─→ OpportunityEmbeddingTextBuilder (builds query text)
    ├─→ EmbeddingService (generates query vector via Gemini FREE API)
    └─→ Cache (stores query embedding for 1 hour)
    ↓
Vector Similarity Search (PostgreSQL + pgvector)
    ├─→ Apply exact SQL filters first
    │   ├─→ status = active
    │   ├─→ deadline_status != expired
    │   ├─→ verification_status != suspicious
    │   ├─→ ethiopian_eligibility != not_eligible
    │   ├─→ deadline >= now()
    │   ├─→ category (if specified)
    │   ├─→ country_scope (if specified)
    │   ├─→ degree (if specified)
    │   ├─→ funding (if specified)
    │   ├─→ study_field (if specified)
    │   └─→ location_type (if specified)
    ├─→ Vector similarity calculation
    │   └─→ 1 - (embedding <=> query_embedding) -- cosine similarity
    ├─→ Filter by similarity threshold (>= 0.7)
    └─→ Order by similarity DESC
    ↓
KEYWORD SEARCH (baseline/fallback)
    ↓
Traditional ILIKE Search
    ├─→ title, description, requirements ILIKE '%keywords%'
    ├─→ Apply same exact SQL filters
    └─→ Order by trust_score, created_at
    ↓
HYBRID RANKING
    ↓
Merge Results
    ├─→ Semantic score (70% weight)
    ├─→ Keyword score (20% weight)
    └─→ Freshness score (10% weight)
    ↓
Final Ranking
    ├─→ hybrid_score DESC
    ├─→ ethiopian_eligibility (eligible first)
    ├─→ trust_score DESC
    └─→ created_at DESC
    ↓
Return Results to User
```

### Example Hybrid Search:
**Query**: "AI internships in Addis Ababa before September 30"

**Semantic Component**: "AI internships" → finds ML, Data Science, AI research roles

**Exact Filters**:
- `type = internship`
- `location = Addis Ababa`  
- `deadline <= 2026-09-30`
- `status = active`
- `verification_status != suspicious`

**Result**: Combines semantic understanding with exact business constraints

---

## ✅ E. Existing Validation Flow (Preserved)

The complete validation pipeline remains intact:

```
AI Extraction
    ↓
Source Validation (OfficialSourceVerifier)
    ├─→ Organization legitimacy check
    ├─→ Domain verification
    └─→ Official URL validation
    ↓
ApplicationVerifier (URL-level)
    ├─→ Valid HTTP/HTTPS URL
    ├─→ URL accessibility check
    ├─→ Redirect handling
    ├─→ Application-like URL detection
    ├─→ Destination domain analysis
    └─→ Organization domain relationship
    ↓
ApplyButtonVerifier (HTML-level)
    ├─→ Download HTML
    ├─→ Inspect webpage
    ├─→ Find application mechanism
    ├─→ Check for "Apply Now" buttons
    ├─→ Verify application forms
    ├─→ Check CV/resume upload fields
    └─→ Extract direct apply URLs
    ↓
Valid Opportunity
    ↓
EMBEDDING GENERATION (NEW)
    ↓
Store in PostgreSQL
```

**Key Point**: Embedding generation happens AFTER validation, ensuring only legitimate opportunities get embeddings.

---

## 💻 F. Commands

### Migration:
```bash
# Run database migration
php artisan migrate

# This will:
# 1. Enable pgvector extension
# 2. Add embedding columns
# 3. Create the HNSW vector index
```

### pgvector Setup:
```bash
# Ensure PostgreSQL has pgvector installed
# For Ubuntu/Debian:
sudo apt-get install postgresql-14-pgvector

# For macOS with Homebrew:
brew install pgvector

# Restart PostgreSQL service
sudo service postgresql restart
```

### Embedding Backfill:
```bash
# Generate embeddings for existing opportunities (synchronous)
php artisan opportunities:generate-embeddings --batch=50

# Generate embeddings using queue (recommended for large datasets)
php artisan opportunities:generate-embeddings --batch=50 --queue

# Force regenerate all embeddings
php artisan opportunities:generate-embeddings --force

# Generate embedding for specific opportunity
php artisan opportunities:generate-embeddings --id=123
```

### Queue Processing:
```bash
# Start queue worker for embedding jobs
php artisan queue:work --queue=embeddings

# Process all embedding jobs
php artisan queue:work --queue=embeddings --stop-when-empty
```

> **No queue worker? No problem.** User-triggered web discovery and a full
> background collection run fully **synchronously** by default, so results can
> be gathered and saved without a queue worker process:
> - `OPPORTUNITY_SYNC_USER_DISCOVERY=true` → user searches that trigger web
>   discovery process candidates inline (default `true`).
> - `php artisan opportunities:discover` → runs synchronously by default
>   (use `--queue` to dispatch candidates to the queue instead).

### Windows Task Scheduler (every-6-hour background sync)
Laravel's own scheduler only runs while `php artisan schedule:work` is running.
On a Windows dev machine the simplest reliable way to keep collecting new
opportunities automatically is to register the provided batch script with
**Windows Task Scheduler**:

1. Locate the script: `backendais/scripts/sync_opportunities.bat`
2. Be sure `php` is on your `PATH` (or edit the `SET PHP=` line with the full
   path to `php.exe`).
3. Open **Task Scheduler** → **Create Basic Task**:
   - Trigger: **Daily** (or use Advanced → run every 6 hours).
   - Action: **Start a program** → Program = the `.bat` file above.
   - Run whether user is logged on or not (optional).
4. The script runs, in order, and logs to `storage/logs/sync-<date>.log`:
   ```bash
   php artisan opportunities:discover           # 1. search+validate+save
   php artisan opportunities:generate-embeddings # 2. embed any new rows
   php artisan opportunities:update-deadlines    # 3. expire past deadlines
   ```

For a foreground manual run of the whole pipeline at any time:
```bash
php artisan opportunities:discover
php artisan opportunities:generate-embeddings
php artisan opportunities:update-deadlines
```

### Tests:
```bash
# Run semantic search tests
php artisan test --filter SemanticSearchTest

# Run specific test
php artisan test --filter test_similar_semantic_query_finds_relevant_opportunities
```

---

## 🔐 G. Environment Variables

Add these to your `.env` file:

```bash
# Gemini API Configuration (FREE)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
GEMINI_EMBEDDING_DIMENSIONS=768

# Semantic Search Configuration
OPPORTUNITY_SEMANTIC_SEARCH_ENABLED=true
OPPORTUNITY_MIN_SIMILARITY=0.7
OPPORTUNITY_SEMANTIC_WEIGHT=0.7
OPPORTUNITY_KEYWORD_WEIGHT=0.2
OPPORTUNITY_FRESHNESS_WEIGHT=0.1
OPPORTUNITY_EMBEDDING_BATCH_SIZE=10
OPPORTUNITY_EMBEDDING_CACHE_TTL=3600
OPPORTUNITY_KEYWORD_FALLBACK=true

# Database Configuration (PostgreSQL required for pgvector)
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=opportunityai
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
```

**Where values come from:**
- `GEMINI_API_KEY`: Get from [Google AI Studio](https://makersuite.google.com/app/apikey) - **FREE**
- `GEMINI_EMBEDDING_MODEL`: Default is `gemini-embedding-001` (free model, 768 dimensions)
- `GEMINI_EMBEDDING_DIMENSIONS`: Must match model (768 for gemini-embedding-001)
- Other values: Tunable configuration based on your needs

---

## 🔑 How to Get FREE Gemini API Key

### Step-by-Step Guide:

#### 1. **Create Google Account:**
- Go to [https://accounts.google.com](https://accounts.google.com)
- Sign up for free (if you don't have one)

#### 2. **Access Google AI Studio:**
- Go to [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
- Sign in with your Google account

#### 3. **Create API Key:**
- Click "Create API Key" button
- Copy the generated API key (starts with `AIza...`)
- **IMPORTANT:** Save this key securely!

#### 4. **Add to Your `.env` File:**
```bash
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### 5. **Verify Your Key:**
- The key should work immediately
- No billing setup required
- No credit card needed

### **Gemini API Key Features:**

✅ **Completely FREE** - No charges for embedding API  
✅ **No Billing Setup** - No credit card required  
✅ **Generous Limits** - High rate limits for development  
✅ **Easy Setup** - Create key in 2 minutes  
✅ **Production Ready** - Suitable for production use  

### **Security Notes:**

🔒 **NEVER** commit your API key to Git  
🔒 **NEVER** share it publicly  
🔒 **ALWAYS** use environment variables  
🔒 **Keep it secret** like a password  

### **API Key Location in .env:**
```bash
# Add this line to your backendais/.env file
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### **Troubleshooting:**

**If API key doesn't work:**
1. Verify you copied the entire key (no spaces)
2. Check your Google account is active
3. Try regenerating the key in Google AI Studio
4. Ensure you have internet connectivity

**If you see rate limit errors:**
- Gemini has generous but not unlimited limits
- Implement caching (already done in our code)
- Add delays between requests if needed

---

## 🧪 H. Testing

### Test Coverage:

#### 1. Semantic Search Tests:
```bash
# Test similar semantic query finds relevant opportunities
php artisan test --filter test_similar_semantic_query_finds_relevant_opportunities

# Test different meaning has low relevance  
php artisan test --filter test_different_meaning_has_low_relevance

# Test exact filter works correctly
php artisan test --filter test_exact_filter_works_correctly
```

#### 2. Business Logic Tests:
```bash
# Test expired opportunities are excluded
php artisan test --filter test_expired_opportunities_are_excluded

# Test missing embedding doesn't crash search
php artisan test --filter test_missing_embedding_doesnt_crash_search

# Test embedding service failure falls back gracefully
php artisan test --filter test_embedding_service_failure_falls_back_gracefully
```

#### 3. Integration Tests:
```bash
# Test similar opportunities can be found
php artisan test --filter test_similar_opportunities_can_be_found

# Test validation pipeline remains intact
php artisan test --filter test_validation_pipeline_remains_intact
```

### Manual Testing:

#### Test Semantic Search:
```bash
# Start Laravel server
php artisan serve

# Test search endpoint
curl "http://localhost:8000/api/search?q=AI%20internships"

# Should return opportunities with high semantic similarity
# Response includes: semantic_search_used, hybrid_score, similarity_score
```

#### Test Similar Opportunities:
```bash
# Get similar opportunities
curl "http://localhost:8000/api/opportunities/123/similar"

# Should return semantically similar opportunities
```

#### Test Exact Filters:
```bash
# Test with country filter
curl "http://localhost:8000/api/search?q=internships&country=Ethiopia"

# Test with degree filter
curl "http://localhost:8000/api/search?q=scholarships&degree=PhD"
```

---

## 🎯 I. Final Recommendation

### Implementation Type: **HYBRID SEMANTIC + KEYWORD + STRUCTURED FILTERING**

**Why Hybrid Approach:**

1. **Semantic Understanding**: Embeddings capture meaning, not just keywords
   - "AI internship" finds "Machine Learning Internship", "Data Science Trainee"
   - Handles synonyms, related concepts, and natural language variations

2. **Exact Business Constraints**: PostgreSQL filters ensure precise requirements
   - Deadlines, locations, eligibility, funding types are exact matches
   - No false positives from semantic drift

3. **Keyword Baseline**: Traditional search provides reliable fallback
   - Ensures results even when embedding API fails
   - Maintains existing user expectations

4. **Configurable Weights**: Tunable balance between relevance signals
   - 70% semantic (meaning), 20% keyword (exact matches), 10% freshness (recency)
   - Weights can be adjusted based on user feedback and analytics

### Architecture Benefits:

✅ **Production-Quality**: Graceful degradation, error handling, caching  
✅ **Scalable**: PostgreSQL pgvector handles millions of vectors efficiently  
✅ **Maintainable**: Clear separation of concerns, reusable services  
✅ **Testable**: Comprehensive test coverage for all components  
✅ **Extensible**: Easy to add new embedding models or search strategies  
✅ **Performance**: Vector indexing, query caching, batch processing  

### Key Success Factors:

1. **Validation Pipeline Preserved**: All existing fraud detection and verification remains intact
2. **Graceful Degradation**: System works even if embedding API fails
3. **No Data Loss**: Existing opportunities continue to work without embeddings
4. **Backward Compatible**: Frontend requires no changes
5. **Cost-Effective**: Uses Google's FREE gemini-embedding-001 model

### Production Readiness:

The implementation is **production-ready** with:
- Comprehensive error handling and logging
- Queue-based async processing for embeddings
- Configurable performance parameters
- Extensive test coverage
- Fallback mechanisms
- Security best practices (no API key exposure)
- **FREE embedding API via Google Gemini**

---

## 💰 Cost Benefits with Gemini

### **FREE Embedding API:**
- **Google Gemini embedding-001**: Completely FREE
- **No token limits** for development and moderate usage
- **768 dimensions** (good quality for semantic search)
- **No billing setup required**

### **Cost Comparison:**
| Service | Cost | Notes |
|---------|------|-------|
| **Gemini embedding-001** | **FREE** | No cost, generous limits |
| OpenAI text-embedding-3-small | $0.02/1M tokens | Paid service |
| Cohere Embeddings | $0.10/1M tokens | Paid service |

### **Total Monthly Operating Cost with Gemini:**
- **Embeddings**: $0.00 (FREE)
- **PostgreSQL**: $15-50
- **Hosting**: $20-100
- **Domain + SSL**: $15-30
- **Total**: **$50-180/month** (same as before, but $0 for embeddings!)

---

## 📊 Performance Considerations

### Vector Search Performance:
- **HNSW Index**: Fast approximate nearest-neighbor search
- **Cosine Similarity**: Efficient distance metric for semantic search
- **Query Caching**: Reduces embedding API calls for repeated queries
- **Batch Processing**: Efficient embedding generation for bulk operations

### Database Optimization:
- **Vector Index**: HNSW index on `embedding` optimized for similarity search
- **Index on Metadata**: B-tree indexes on `embedding_model` and `embedding_generated_at`
- **Connection Pooling**: Laravel's built-in connection management
- **Query Optimization**: Exact filters applied before vector search

### Scalability:
- **Horizontal Scaling**: PostgreSQL read replicas for search traffic
- **Queue Processing**: Distributed embedding generation
- **CDN Integration**: Cache frequent search results
- **Monitoring**: Track embedding API costs and performance

---

## 🔮 Future Enhancements

### Potential Improvements:
1. **Personalized Search**: User profile-based re-ranking
2. **Multi-language**: Support for Amharic and other local languages
3. **Image Search**: Visual similarity for opportunity logos/images
4. **Real-time Updates**: Streaming search results as users type
5. **Advanced Analytics**: Search quality metrics and user feedback
6. **Alternative Models**: Experiment with different embedding providers
7. **Query Expansion**: Automatic query enhancement based on context
8. **Voice Search**: Natural language voice queries

### Extensibility Points:
- **Embedding Models**: Easy to switch between OpenAI, Cohere, or local models
- **Search Strategies**: Add new ranking algorithms without core changes
- **Filter Types**: Extend structured filters as business needs evolve
- **Similarity Metrics**: Support different distance functions (cosine, euclidean, dot product)

---

## 📝 Summary

The OpportunityAI platform has been successfully upgraded to a **hybrid semantic search system** that:

- ✅ Maintains all existing validation and fraud detection
- ✅ Provides semantic understanding through embeddings
- ✅ Preserves exact database filtering for business constraints  
- ✅ Offers graceful fallback when embedding API fails
- ✅ Includes comprehensive testing and error handling
- ✅ Is production-ready with scalable architecture
- ✅ Supports future enhancements and model changes

The implementation follows best practices for production AI systems, ensuring reliability, maintainability, and extensibility while delivering improved search relevance for users seeking international opportunities.