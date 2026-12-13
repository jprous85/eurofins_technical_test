<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Sleep;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Sleep::fake();
    }

    protected function tvMazeFixture(string $name): array
    {
        return json_decode(file_get_contents(__DIR__."/Fixtures/tvmaze/{$name}"), true);
    }
}
