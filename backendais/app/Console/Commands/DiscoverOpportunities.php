<?php

namespace App\Console\Commands;

use App\Services\FetchOpportunityService;
use Illuminate\Console\Command;

class DiscoverOpportunities extends Command
{
    protected $signature = 'opportunities:discover
        {--sync : Process candidates synchronously instead of queuing them}
        {--queries= : Maximum number of search queries to run}
        {--per-query= : Maximum candidates to process per query}';

    protected $description = 'Run the automatic multi-strategy opportunity discovery pipeline';

    public function handle(FetchOpportunityService $service): int
    {
        $this->info('Starting opportunity discovery...');

        $service->run(
            $this->option('queries') !== null ? (int) $this->option('queries') : null,
            $this->option('per-query') !== null ? (int) $this->option('per-query') : null,
            (bool) $this->option('sync')
        );

        $this->info('Opportunity discovery finished.');

        return self::SUCCESS;
    }
}
