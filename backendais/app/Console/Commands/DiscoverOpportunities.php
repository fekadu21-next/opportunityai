<?php

namespace App\Console\Commands;

use App\Services\FetchOpportunityService;
use Illuminate\Console\Command;

class DiscoverOpportunities extends Command
{
    protected $signature = 'opportunities:discover
        {--queue : Process candidates by dispatching to the queue instead of inline}
        {--queries= : Maximum number of search queries to run}
        {--per-query= : Maximum candidates to process per query}';

    protected $description = 'Run the automatic multi-strategy opportunity discovery pipeline';

    public function handle(FetchOpportunityService $service): int
    {
        $this->info('1/3 Updating past deadlines to keep expired items in history...');
        \Illuminate\Support\Facades\Artisan::call('opportunities:update-deadlines');

        $this->info('2/3 Starting opportunity web discovery pipeline...');
        $runSync = !(bool) $this->option('queue');

        $service->run(
            $this->option('queries') !== null ? (int) $this->option('queries') : null,
            $this->option('per-query') !== null ? (int) $this->option('per-query') : null,
            $runSync
        );

        $this->info('3/3 Generating vector embeddings for new opportunities...');
        // In queue mode, embed via the workers too so the scheduler process
        // never blocks on Gemini. In sync mode run it directly.
        \Illuminate\Support\Facades\Artisan::call(
            $runSync ? 'opportunities:generate-embeddings' : 'opportunities:generate-embeddings --queue'
        );

        $this->info('Opportunity discovery and sync finished successfully.');

        return self::SUCCESS;
    }
}
