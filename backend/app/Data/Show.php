<?php

namespace App\Data;

final readonly class Show
{
    /**
     * @param  list<string>  $genres
     * @param  list<string>  $scheduleDays
     * @param  list<CastMember>  $cast
     * @param  list<Season>  $seasons
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $type,
        public ?string $language,
        public array $genres,
        public ?string $status,
        public ?int $runtime,
        public ?string $premiered,
        public ?string $ended,
        public ?float $rating,
        public ?string $network,
        public ?string $country,
        public ?string $scheduleTime,
        public array $scheduleDays,
        public ?string $officialSite,
        public ?string $imdbId,
        public ?string $imageMedium,
        public ?string $imageOriginal,
        public ?string $summary,
        public array $cast = [],
        public array $seasons = [],
    ) {}

    public static function fromTvMaze(array $data): self
    {
        $channel = $data['network'] ?? $data['webChannel'] ?? null;
        $embedded = $data['_embedded'] ?? [];

        return new self(
            id: (int) $data['id'],
            name: (string) $data['name'],
            type: $data['type'] ?? null,
            language: $data['language'] ?? null,
            genres: array_values($data['genres'] ?? []),
            status: $data['status'] ?? null,
            runtime: $data['runtime'] ?? $data['averageRuntime'] ?? null,
            premiered: $data['premiered'] ?? null,
            ended: $data['ended'] ?? null,
            rating: isset($data['rating']['average']) ? (float) $data['rating']['average'] : null,
            network: $channel['name'] ?? null,
            country: $channel['country']['name'] ?? null,
            scheduleTime: ($data['schedule']['time'] ?? '') ?: null,
            scheduleDays: array_values($data['schedule']['days'] ?? []),
            officialSite: $data['officialSite'] ?? null,
            imdbId: $data['externals']['imdb'] ?? null,
            imageMedium: $data['image']['medium'] ?? null,
            imageOriginal: $data['image']['original'] ?? null,
            summary: self::plainText($data['summary'] ?? null),
            cast: array_map(CastMember::fromTvMaze(...), $embedded['cast'] ?? []),
            seasons: array_map(Season::fromTvMaze(...), $embedded['seasons'] ?? []),
        );
    }

    private static function plainText(?string $html): ?string
    {
        if ($html === null) {
            return null;
        }

        $text = trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5));

        return $text === '' ? null : $text;
    }
}
