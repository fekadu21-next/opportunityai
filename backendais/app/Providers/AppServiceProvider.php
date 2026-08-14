<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Opportunity;
use App\Observers\OpportunityObserver;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Opportunity::observe(OpportunityObserver::class);
    }
}
