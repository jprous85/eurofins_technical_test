<?php

namespace App\Http\Resources;

use App\Data\Show;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Show
 */
class ShowSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'image' => $this->imageMedium,
            'genres' => $this->genres,
            'rating' => $this->rating,
            'status' => $this->status,
            'premiered' => $this->premiered,
            'network' => $this->network,
        ];
    }
}
