<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SearchShowsRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'q' => ['required', 'string', 'max:100'],
        ];
    }

    public function term(): string
    {
        return $this->string('q')->squish()->toString();
    }
}
