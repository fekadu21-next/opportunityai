<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$nlp = app(\App\Services\NLPService::class)->extractKeywords('jobbs in Ethiopia');
echo json_encode($nlp, JSON_PRETTY_PRINT);
