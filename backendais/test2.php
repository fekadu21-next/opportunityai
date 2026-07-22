<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$result = app(\App\Services\OpportunitySearchService::class)->search('agronomy', null, 'national');
echo "RESULT FROM SEARCH:\n";
echo json_encode($result, JSON_PRETTY_PRINT);
echo "\n";
