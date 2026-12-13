<?php

namespace App\Services;

use App\Data\Show;
use App\Services\TvMaze\TvMazeClient;
use App\Support\TitleMatcher;
use Illuminate\Support\Collection;

class ShowSearch
{
    public function __construct(private readonly TvMazeClient $tvMaze) {}

    /**
     * TVMaze search is fuzzy and returns unrelated shows for half-typed words,
     * so only shows whose title or one of its akas matches the query are kept.
     *
     * @return Collection<int, Show>
     */
    public function search(string $query): Collection
    {
        $shows = $this->tvMaze->search($query);

        $unmatchedIds = $shows
            ->reject(fn (Show $show) => TitleMatcher::matches($query, $show->name))
            ->pluck('id')
            ->all();

        if ($unmatchedIds === []) {
            return $shows;
        }

        $akas = $this->tvMaze->akas($unmatchedIds);

        return $shows
            ->filter(fn (Show $show) => ! in_array($show->id, $unmatchedIds, true) || collect($akas[$show->id] ?? [])
                ->contains(fn (string $aka) => TitleMatcher::matches($query, $aka)))
            ->values();
    }
}
