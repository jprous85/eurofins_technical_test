<?php

namespace Tests\Unit;

use App\Support\TitleMatcher;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class TitleMatcherTest extends TestCase
{
    #[DataProvider('matching')]
    public function test_it_matches_related_titles(string $query, string $title): void
    {
        $this->assertTrue(TitleMatcher::matches($query, $title));
    }

    #[DataProvider('notMatching')]
    public function test_it_rejects_unrelated_titles(string $query, string $title): void
    {
        $this->assertFalse(TitleMatcher::matches($query, $title));
    }

    public static function matching(): array
    {
        return [
            'exact title' => ['the office', 'The Office'],
            'half-typed last word' => ['the offi', 'The Office'],
            'words in other order' => ['bad breaking', 'Breaking Bad'],
            'accents and case' => ['berlin', 'Berlín y la dama del armiño'],
            'punctuation' => ['breakin', 'The Break-In'],
            'typo in a complete word' => ['braking bad', 'Breaking Bad'],
            'word inside a longer title' => ['papel', 'La Casa de Papel'],
        ];
    }

    public static function notMatching(): array
    {
        return [
            'similar but different word' => ['strang', 'Strong'],
            'half-typed word with no match' => ['the offi', 'Bake Off: The Professionals'],
            'only some words match' => ['succes', 'Race'],
            'typo in the last word' => ['dark angle', 'Dark Angel'],
            'short words do not allow typos' => ['bed', 'Bad'],
            'empty query' => ['!!', 'Friends'],
        ];
    }
}
