<?php

namespace Tests\Feature;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ShowDetailTest extends TestCase
{
    public function test_it_returns_the_show_with_its_cast_and_seasons(): void
    {
        Http::fake([
            'api.tvmaze.com/shows/1*' => Http::response($this->tvMazeFixture('show.json')),
        ]);

        $this->getJson('/api/shows/1')
            ->assertOk()
            ->assertJsonPath('data.id', 1)
            ->assertJsonPath('data.name', 'Under the Dome')
            ->assertJsonPath('data.network', 'CBS')
            ->assertJsonPath('data.schedule.days', ['Thursday'])
            ->assertJsonPath('data.imdb_url', 'https://www.imdb.com/title/tt1553656/')
            ->assertJsonPath('data.cast.0.name', 'Mike Vogel')
            ->assertJsonPath('data.seasons.0.number', 1)
            ->assertJsonPath('data.seasons.0.episodes', 13)
            ->assertJsonStructure([
                'data' => [
                    'id', 'name', 'type', 'language', 'genres', 'status', 'runtime',
                    'premiered', 'ended', 'rating', 'network', 'country', 'schedule',
                    'official_site', 'imdb_url', 'image' => ['medium', 'original'],
                    'summary', 'cast', 'seasons',
                ],
            ]);

        Http::assertSent(fn (Request $request) => str_contains(urldecode($request->url()), 'embed[0]=cast'));
    }

    public function test_the_summary_is_returned_as_plain_text(): void
    {
        Http::fake(['api.tvmaze.com/*' => Http::response($this->tvMazeFixture('show.json'))]);

        $summary = $this->getJson('/api/shows/1')->json('data.summary');

        $this->assertStringStartsWith('Under the Dome is the story', $summary);
        $this->assertStringNotContainsString('<', $summary);
    }

    public function test_it_answers_404_when_the_show_does_not_exist(): void
    {
        Http::fake(['api.tvmaze.com/*' => Http::response(['name' => 'Not Found', 'status' => 404], 404)]);

        $this->getJson('/api/shows/999999')
            ->assertNotFound()
            ->assertJsonPath('message', 'Show not found.');
    }

    public function test_non_numeric_ids_are_rejected_without_calling_tvmaze(): void
    {
        Http::fake();

        $this->getJson('/api/shows/abc')->assertNotFound();

        Http::assertNothingSent();
    }

    public function test_it_answers_503_when_tvmaze_cannot_be_reached(): void
    {
        Http::fake(fn () => throw new ConnectionException('Could not resolve host'));

        $this->getJson('/api/shows/1')->assertServiceUnavailable();
    }
}
