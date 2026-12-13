<?php

namespace App\Exceptions\TvMaze;

use Illuminate\Http\JsonResponse;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class TvMazeUnavailableException extends RuntimeException
{
    public function __construct(
        string $message,
        private readonly int $statusCode,
        private readonly ?int $upstreamStatus = null,
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, 0, $previous);
    }

    public static function unreachable(Throwable $previous): self
    {
        return new self('TVMaze could not be reached.', Response::HTTP_SERVICE_UNAVAILABLE, previous: $previous);
    }

    public static function badResponse(int $upstreamStatus): self
    {
        return new self("TVMaze answered with HTTP {$upstreamStatus}.", Response::HTTP_BAD_GATEWAY, $upstreamStatus);
    }

    public function context(): array
    {
        return array_filter(['upstream_status' => $this->upstreamStatus]);
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => 'The TV shows provider is not available right now. Please try again in a moment.',
        ], $this->statusCode);
    }
}
