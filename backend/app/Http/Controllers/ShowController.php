<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchShowsRequest;
use App\Http\Resources\ShowResource;
use App\Http\Resources\ShowSummaryResource;
use App\Services\ShowSearch;
use App\Services\TvMaze\TvMazeClient;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ShowController extends Controller
{
    public function __construct(
        private readonly TvMazeClient $tvMaze,
        private readonly ShowSearch $showSearch,
    ) {}

    public function index(SearchShowsRequest $request): AnonymousResourceCollection
    {
        return ShowSummaryResource::collection($this->showSearch->search($request->term()));
    }

    public function show(int $id): ShowResource
    {
        return new ShowResource($this->tvMaze->find($id));
    }
}
