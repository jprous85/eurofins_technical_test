<?php

namespace App\Providers;

use App\Services\TvMaze\TvMazeClient;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Http\Client\Factory as Http;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(TvMazeClient::class, fn (Application $app) => new TvMazeClient(
            http: $app->make(Http::class),
            cache: $app->make('cache.store'),
            baseUrl: config('services.tvmaze.base_url'),
            timeout: config('services.tvmaze.timeout'),
            retries: config('services.tvmaze.retries'),
            cacheTtl: config('services.tvmaze.cache_ttl'),
        ));
    }

    public function boot(): void
    {
        //
    }
}
