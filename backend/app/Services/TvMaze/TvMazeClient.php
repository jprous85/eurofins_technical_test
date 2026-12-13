<?php

namespace App\Services\TvMaze;

use App\Data\Show;
use App\Exceptions\TvMaze\ShowNotFoundException;
use App\Exceptions\TvMaze\TvMazeUnavailableException;
use Illuminate\Contracts\Cache\Repository as Cache;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory as Http;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Throwable;

class TvMazeClient
{
    public function __construct(
        private readonly Http $http,
        private readonly Cache $cache,
        private readonly string $baseUrl,
        private readonly int $timeout = 5,
        private readonly int $retries = 2,
        private readonly int $cacheTtl = 600,
        private readonly int $akasCacheTtl = 86400,
    ) {}

    /**
     * @return Collection<int, Show>
     */
    public function search(string $query): Collection
    {
        $key = 'tvmaze:search:'.md5(Str::lower($query));

        $results = $this->cache->remember(
            $key,
            $this->cacheTtl,
            fn () => $this->get('search/shows', ['q' => $query]) ?? [],
        );

        return collect($results)
            ->pluck('show')
            ->filter()
            ->map(fn (array $show) => Show::fromTvMaze($show))
            ->values();
    }

    public function find(int $id): Show
    {
        $data = $this->cache->remember(
            "tvmaze:show:{$id}",
            $this->cacheTtl,
            fn () => $this->get("shows/{$id}", ['embed' => ['cast', 'seasons']]),
        );

        if ($data === null) {
            throw new ShowNotFoundException($id);
        }

        return Show::fromTvMaze($data);
    }

    /**
     * Shows whose akas can't be fetched are left out instead of failing the search.
     *
     * @param  list<int>  $ids
     * @return array<int, list<string>>
     */
    public function akas(array $ids): array
    {
        $akas = [];
        $missing = [];

        foreach ($ids as $id) {
            $cached = $this->cache->get("tvmaze:akas:{$id}");

            if ($cached === null) {
                $missing[] = $id;
            } else {
                $akas[$id] = $cached;
            }
        }

        if ($missing === []) {
            return $akas;
        }

        $responses = $this->http->pool(fn (Pool $pool) => array_map(
            fn (int $id) => $pool->as((string) $id)
                ->baseUrl($this->baseUrl)
                ->acceptJson()
                ->timeout($this->timeout)
                ->get("shows/{$id}/akas"),
            $missing,
        ));

        foreach ($responses as $id => $response) {
            if (! $response instanceof Response || ! $response->successful() || ! is_array($response->json())) {
                continue;
            }

            $names = array_values(array_filter(array_column($response->json(), 'name')));
            $this->cache->put("tvmaze:akas:{$id}", $names, $this->akasCacheTtl);
            $akas[(int) $id] = $names;
        }

        return $akas;
    }

    private function get(string $uri, array $query = []): ?array
    {
        try {
            $response = $this->request()->get($uri, $query);
        } catch (ConnectionException $e) {
            throw TvMazeUnavailableException::unreachable($e);
        }

        if ($response->notFound()) {
            return null;
        }

        if ($response->failed() || ! is_array($response->json())) {
            throw TvMazeUnavailableException::badResponse($response->status());
        }

        return $response->json();
    }

    private function request(): PendingRequest
    {
        return $this->http
            ->baseUrl($this->baseUrl)
            ->acceptJson()
            ->timeout($this->timeout)
            ->retry($this->retries + 1, 250, $this->shouldRetry(...), throw: false);
    }

    private function shouldRetry(Throwable $e): bool
    {
        if ($e instanceof ConnectionException) {
            return true;
        }

        return $e instanceof RequestException
            && ($e->response->serverError() || $e->response->tooManyRequests());
    }
}
