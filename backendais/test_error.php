<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$failed = \Illuminate\Support\Facades\DB::table('failed_jobs')->latest('failed_at')->first();
echo $failed->exception;
