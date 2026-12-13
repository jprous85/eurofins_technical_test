<?php

namespace App\Exceptions\TvMaze;

use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ShowNotFoundException extends NotFoundHttpException
{
    public function __construct(public readonly int $showId)
    {
        parent::__construct('Show not found.');
    }
}
