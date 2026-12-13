<?php

namespace Tests\Feature;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SearchShowsTest extends TestCase
{
    public function test_it_returns_the_shows_matching_the_query(): void
    {
        Http::fake([
            'api.tvmaze.com/search/shows*' => Http::response($this->tvMazeFixture('search.json')),
        ]);

        $this->getJson('/api/shows?q=girls')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0', [
                'id' => 139,
                'name' => 'Girls',
                'image' => 'https://static.tvmaze.com/uploads/images/medium_portrait/31/78286.jpg',
                'genres' => ['Drama', 'Romance'],
                'rating' => 6.4,
                'status' => 'Running',
                'premiered' => '2012-04-15',
                'network' => 'HBO',
            ])
            ->assertJsonPath('data.1.rating', null);

        Http::assertSent(fn (Request $request) => $request['q'] === 'girls');
    }

    public function test_it_returns_an_empty_list_when_nothing_matches(): void
    {
        Http::fake(['api.tvmaze.com/*' => Http::response([])]);

        $this->getJson('/api/shows?q=zzzzzzzz')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_the_query_is_required(): void
    {
        Http::fake();

        $this->getJson('/api/shows')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('q');

        Http::assertNothingSent();
    }

    public function test_repeated_searches_are_served_from_cache(): void
    {
        Http::fake(['api.tvmaze.com/*' => Http::response($this->tvMazeFixture('search.json'))]);

        $this->getJson('/api/shows?q=Girls')->assertOk();
        $this->getJson('/api/shows?q=girls')->assertOk();

        Http::assertSentCount(1);
    }

    public function test_it_answers_503_when_tvmaze_cannot_be_reached(): void
    {
        Http::fake(fn () => throw new ConnectionException('Connection timed out'));

        $this->getJson('/api/shows?q=girls')
            ->assertServiceUnavailable()
            ->assertJsonStructure(['message']);
    }

    public function test_it_answers_502_when_tvmaze_fails(): void
    {
        Http::fake(['api.tvmaze.com/*' => Http::response('Oops', 500)]);

        $this->getJson('/api/shows?q=girls')
            ->assertStatus(502)
            ->assertJsonStructure(['message']);
    }

    public function test_it_retries_when_tvmaze_is_rate_limiting(): void
    {
        Http::fake([
            'api.tvmaze.com/*' => Http::sequence()
                ->push(null, 429)
                ->push($this->tvMazeFixture('search.json')),
        ]);

        $this->getJson('/api/shows?q=girls')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        Http::assertSentCount(2);
    }
}
