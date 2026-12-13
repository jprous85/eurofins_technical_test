<?php

namespace App\Data;

final readonly class Season
{
    public function __construct(
        public int $id,
        public int $number,
        public ?string $name,
        public ?int $episodes,
        public ?string $premiereDate,
        public ?string $endDate,
    ) {}

    public static function fromTvMaze(array $data): self
    {
        return new self(
            id: (int) $data['id'],
            number: (int) ($data['number'] ?? 0),
            name: ($data['name'] ?? '') ?: null,
            episodes: $data['episodeOrder'] ?? null,
            premiereDate: $data['premiereDate'] ?? null,
            endDate: $data['endDate'] ?? null,
        );
    }
}
