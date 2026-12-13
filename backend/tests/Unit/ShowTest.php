<?php

namespace Tests\Unit;

use App\Data\Show;
use PHPUnit\Framework\TestCase;

class ShowTest extends TestCase
{
    public function test_web_only_shows_take_the_channel_from_web_channel(): void
    {
        $show = Show::fromTvMaze([
            'id' => 10,
            'name' => 'Some Web Series',
            'network' => null,
            'webChannel' => ['name' => 'Netflix', 'country' => null],
            'runtime' => null,
            'averageRuntime' => 52,
        ]);

        $this->assertSame('Netflix', $show->network);
        $this->assertNull($show->country);
        $this->assertSame(52, $show->runtime);
    }

    public function test_missing_optional_fields_do_not_break_the_mapping(): void
    {
        $show = Show::fromTvMaze(['id' => 1, 'name' => 'Bare']);

        $this->assertSame([], $show->genres);
        $this->assertNull($show->rating);
        $this->assertNull($show->imageMedium);
        $this->assertNull($show->summary);
        $this->assertNull($show->scheduleTime);
        $this->assertSame([], $show->cast);
    }

    public function test_html_entities_in_the_summary_are_decoded(): void
    {
        $show = Show::fromTvMaze(['id' => 1, 'name' => 'X', 'summary' => '<p>Tom &amp; Jerry&#39;s <i>show</i></p>']);

        $this->assertSame("Tom & Jerry's show", $show->summary);
    }
}
