<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$classes = [];
foreach (DB::table('jobs')->select('queue', 'payload')->get() as $job) {
    $p = json_decode($job->payload, true);
    $name = $p['displayName'] ?? '?';
    $classes[$job->queue . '|' . $name] = ($classes[$job->queue . '|' . $name] ?? 0) + 1;
}
$a = [];
foreach ($classes as $k => $c) { $a[] = "$k=$c"; }
echo 'jobs: ' . implode('  ', $a) . '  total=' . DB::table('jobs')->count() . PHP_EOL;
echo 'failed_jobs: ' . DB::table('failed_jobs')->count() . PHP_EOL;
echo 'opportunities total=' . DB::table('opportunities')->count()
    . ' active=' . DB::table('opportunities')->where('status', 'active')->count() . PHP_EOL;

echo "--- eligible active by category ---" . PHP_EOL;
$rows = DB::table('opportunities as o')
    ->join('categories as c', 'c.id', '=', 'o.category_id')
    ->where('o.status', 'active')
    ->where('o.verification_status', '!=', 'suspicious')
    ->where('o.ethiopian_eligibility', '!=', 'not_eligible')
    ->where(function ($q) { $q->whereNull('o.deadline_status')->orWhere('o.deadline_status', '!=', 'expired'); })
    ->select('c.name', DB::raw('count(*) c'))
    ->groupBy('c.name')->get();
foreach ($rows as $r) { echo "  {$r->name}: {$r->c}" . PHP_EOL; }