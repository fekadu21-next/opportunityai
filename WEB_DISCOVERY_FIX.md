# Web Discovery Display Fix

## Problem
When searching, the system showed:
- "Searching external sources for more internships..."
- Only 3 available listings (from DB)
- Discovery completed but no new results were added
- Message stayed even after discovery finished

## Root Cause
In sync mode (default), web discovery runs inline and completes before the API response is sent. However:
1. The search was marked as `active` in the database
2. The backend logic didn't mark it as `inactive` after sync discovery completed
3. The frontend saw `searching_sources=true` and kept showing the message
4. Users expected to see all results immediately after discovery completed

## Fix Applied

### Backend Changes (OpportunitySearchService.php)

**1. Mark search as inactive after sync discovery completes:**
```php
if (config('opportunity.sync_user_discovery', true)) {
    // Mark search as completed since discovery ran synchronously
    $fetchKey = md5(json_encode([$queryStr, $contextCategory, $contextType, $filters['fetch_query']]));
    SearchQuery::where('query', 'search:' . $fetchKey)->update(['active' => false]);
    
    // Re-query to get newly discovered results
    $keywordQuery = $this->buildQuery($searchFilters);
    $keywordResults = (clone $keywordQuery)->limit($limit)->get();
    // ... merge and rank results
}
```

**2. Update searching message logic:**
```php
// Only show searching message in async mode when discovery is still running
// In sync mode, discovery completes before response, so no message needed
$syncMode = config('opportunity.sync_user_discovery', true);
$isSearchingSources = $searchMeta['active'] && $activeCount < $threshold && !$webDiscoveryStarted && !$syncMode;
```

### Frontend Changes (OpportunityList.jsx)

**Simplified message logic:**
```javascript
// Only show searching message if backend explicitly indicates sources are being searched
if (response.data.searching_sources && !background) {
  setSearchMessage(response.data.message || 'Searching additional sources...');
} else {
  setSearchMessage('');
}
```

## How It Works Now

### Sync Mode (Default - Enabled)
1. User searches → API receives request
2. If DB results < threshold (3), web discovery dispatched
3. Discovery runs **inline** (synchronously) - completes before response
4. Search marked as `inactive` in database
5. Database re-queried to get newly discovered opportunities
6. Response includes **all results** (DB + newly discovered)
7. **No "searching" message shown** - results appear immediately
8. User sees complete result set right away

### Async Mode (If Disabled)
1. User searches → API receives request
2. If DB results < threshold, web discovery dispatched to queue
3. Response returns immediately with DB results only
4. "Searching external sources..." message shown
5. Frontend polls every 8 seconds for new results
6. When discovery completes, message clears and all results shown

## Configuration
```php
// config/opportunity.php
'sync_user_discovery' => true,  // Keep enabled for immediate results
'min_results_threshold' => 3,    // Trigger discovery if < 3 results
```

## Expected Behavior After Fix

✅ **Scenario 1: DB has enough results (≥3)**
- No web discovery triggered
- All DB results shown immediately
- No "searching" message

✅ **Scenario 2: DB has few results (<3)**
- Web discovery triggered in sync mode
- Discovery completes inline
- All results (DB + newly discovered) shown immediately
- No "searching" message

✅ **Scenario 3: Async mode (if ever needed)**
- Web discovery dispatched to queue
- DB results shown immediately
- "Searching external sources..." message shown
- Frontend polls for new results
- Message clears when discovery completes

## Files Changed
- `backendais/app/Services/OpportunitySearchService.php` (search method)
- `frontendais/src/pages/OpportunityList.jsx` (fetchOpportunities method)

## Verification
Test by searching for a category with few DB results:
1. Should see all results immediately after discovery completes
2. No "Still searching" message after discovery finishes
3. All opportunities (DB + newly discovered) displayed in one go
