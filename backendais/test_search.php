<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$service = app(\App\Services\OpportunitySearchService::class);

// 1. Explicit search
echo "--- EXPLICIT SEARCH ---\n";
$res1 = $service->search('software engineering jobs in Germany', null, null);
echo "Source: " . $res1['source'] . "\n";
echo "Count: " . $res1['count'] . "\n\n";

// 2. Filter click
echo "--- FILTER CLICK ---\n";
$res2 = $service->search('', 'Job', 'national');
echo "Source: " . $res2['source'] . "\n";
echo "Count: " . $res2['count'] . "\n";
