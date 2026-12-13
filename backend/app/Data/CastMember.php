<?php

namespace App\Data;

final readonly class CastMember
{
    public function __construct(
        public int $personId,
        public string $name,
        public ?string $character,
        public ?string $image,
    ) {}

    public static function fromTvMaze(array $data): self
    {
        $person = $data['person'] ?? [];
        $character = $data['character'] ?? [];

        return new self(
            personId: (int) ($person['id'] ?? 0),
            name: (string) ($person['name'] ?? ''),
            character: $character['name'] ?? null,
            image: $character['image']['medium'] ?? $person['image']['medium'] ?? null,
        );
    }
}
