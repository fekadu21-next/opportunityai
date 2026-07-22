<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$result = app(\App\Services\OpportunitySearchService::class)->search('marketing', null, 'national');
echo json_encode($result);
