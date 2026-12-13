<?php

use App\Http\Controllers\ShowController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:60,1')->group(function () {
    Route::get('shows', [ShowController::class, 'index'])->name('shows.index');
    Route::get('shows/{id}', [ShowController::class, 'show'])->whereNumber('id')->name('shows.show');
});
