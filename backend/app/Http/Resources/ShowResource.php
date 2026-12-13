<?php

namespace App\Http\Resources;

use App\Data\CastMember;
use App\Data\Season;
use App\Data\Show;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Show
 */
class ShowResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type,
            'language' => $this->language,
            'genres' => $this->genres,
            'status' => $this->status,
            'runtime' => $this->runtime,
            'premiered' => $this->premiered,
            'ended' => $this->ended,
            'rating' => $this->rating,
            'network' => $this->network,
            'country' => $this->country,
            'schedule' => [
                'time' => $this->scheduleTime,
                'days' => $this->scheduleDays,
            ],
            'official_site' => $this->officialSite,
            'imdb_url' => $this->imdbId ? "https://www.imdb.com/title/{$this->imdbId}/" : null,
            'image' => [
                'medium' => $this->imageMedium,
                'original' => $this->imageOriginal,
            ],
            'summary' => $this->summary,
            'cast' => array_map(fn (CastMember $member) => [
                'id' => $member->personId,
                'name' => $member->name,
                'character' => $member->character,
                'image' => $member->image,
            ], $this->cast),
            'seasons' => array_map(fn (Season $season) => [
                'id' => $season->id,
                'number' => $season->number,
                'name' => $season->name,
                'episodes' => $season->episodes,
                'premiere_date' => $season->premiereDate,
                'end_date' => $season->endDate,
            ], $this->seasons),
        ];
    }
}
