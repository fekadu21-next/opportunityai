<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$response = \Illuminate\Support\Facades\Http::get(
    'https://generativelanguage.googleapis.com/v1beta/models?key=' . env('GEMINI_API_KEY')
);

var_dump(array_map(fn($m) => $m['name'], $response->json()['models'] ?? []));
