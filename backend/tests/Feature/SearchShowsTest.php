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

    public function test_shows_unrelated_to_the_query_are_filtered_out(): void
    {
        Http::fake([
            'api.tvmaze.com/search/shows*' => Http::response([
                ['score' => 0.5, 'show' => ['id' => 1, 'name' => 'Bake Off: The Professionals']],
                ['score' => 0.4, 'show' => ['id' => 2, 'name' => 'The Office']],
            ]),
            'api.tvmaze.com/shows/1/akas' => Http::response([['name' => 'Bake Off: Crème de la Crème']]),
        ]);

        $this->getJson('/api/shows?q=the offi')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'The Office');
    }

    public function test_shows_matching_an_alternative_title_are_kept(): void
    {
        Http::fake([
            'api.tvmaze.com/search/shows*' => Http::response([
                ['score' => 0.5, 'show' => ['id' => 82, 'name' => 'Game of Thrones']],
            ]),
            'api.tvmaze.com/shows/82/akas' => Http::response([
                ['name' => 'Il trono di spade', 'country' => ['code' => 'IT']],
                ['name' => 'Juego de Tronos', 'country' => ['code' => 'ES']],
            ]),
        ]);

        $this->getJson('/api/shows?q=juego de tronos')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Game of Thrones');
    }

    public function test_alternative_titles_are_cached(): void
    {
        Http::fake([
            'api.tvmaze.com/search/shows*' => Http::response([
                ['score' => 0.5, 'show' => ['id' => 82, 'name' => 'Game of Thrones']],
            ]),
            'api.tvmaze.com/shows/82/akas' => Http::response([['name' => 'Juego de Tronos']]),
        ]);

        $this->getJson('/api/shows?q=juego de tronos')->assertOk();
        $this->getJson('/api/shows?q=juego de trono')->assertOk();

        Http::assertSentCount(3);
    }

    public function test_a_failing_akas_request_does_not_break_the_search(): void
    {
        Http::fake([
            'api.tvmaze.com/search/shows*' => Http::response([
                ['score' => 0.5, 'show' => ['id' => 1, 'name' => 'Strong']],
                ['score' => 0.4, 'show' => ['id' => 2, 'name' => 'Strange']],
            ]),
            'api.tvmaze.com/shows/1/akas' => Http::response(null, 500),
        ]);

        $this->getJson('/api/shows?q=strang')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Strange');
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
