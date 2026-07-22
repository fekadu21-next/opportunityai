<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$opps = \App\Models\Opportunity::with('category')->get();
foreach ($opps as $o) {
    echo $o->title . ' - ' . ($o->category ? $o->category->name : 'No Category') . "\n";
}
