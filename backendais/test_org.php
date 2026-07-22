<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$org = \App\Models\Organization::firstOrCreate(
    ['name' => 'Unknown Organization'],
    ['type' => 'Company']
);
echo "Org ID: " . $org->id . "\n";
