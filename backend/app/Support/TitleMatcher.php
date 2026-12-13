<?php

namespace App\Support;

use Illuminate\Support\Str;

class TitleMatcher
{
    private const MIN_TYPO_LENGTH = 5;

    /**
     * The last word may still be half-typed, so it only matches as a prefix.
     */
    public static function matches(string $query, string $title): bool
    {
        $queryWords = self::words($query);
        $titleWords = self::words($title);

        if ($queryWords === [] || $titleWords === []) {
            return false;
        }

        if (str_contains(implode('', $titleWords), implode('', $queryWords))) {
            return true;
        }

        $lastIndex = array_key_last($queryWords);

        return collect($queryWords)->every(
            fn (string $queryWord, int $index) => collect($titleWords)->contains(
                fn (string $titleWord) => str_starts_with($titleWord, $queryWord)
                    || ($index !== $lastIndex && self::isTypo($queryWord, $titleWord)),
            ),
        );
    }

    /**
     * @return list<string>
     */
    private static function words(string $text): array
    {
        $normalized = preg_replace('/[^a-z0-9]+/', ' ', Str::lower(Str::ascii($text)));

        return array_values(array_filter(explode(' ', $normalized)));
    }

    private static function isTypo(string $queryWord, string $titleWord): bool
    {
        return strlen($queryWord) >= self::MIN_TYPO_LENGTH && levenshtein($queryWord, $titleWord) <= 1;
    }
}
