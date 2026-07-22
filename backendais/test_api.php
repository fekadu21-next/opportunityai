<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$nlp = app(App\Services\NLPService::class);
echo json_encode($nlp->extractKeywords('fully funded scholarships in germany'), JSON_PRETTY_PRINT);
