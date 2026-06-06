<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/expensive', function () {
    $iterations = (int) request()->query('iterations', 200_000);
    $bcryptRounds = (int) request()->query('bcrypt', 10);

    $start = microtime(true);

    $sum = 0;
    for ($i = 1; $i <= $iterations; $i++) {
        $sum += sqrt($i) * log($i + 1);
    }

    $hash = password_hash('octane-benchmark', PASSWORD_BCRYPT, ['cost' => $bcryptRounds]);

    return response()->json([
        'iterations' => $iterations,
        'bcrypt_rounds' => $bcryptRounds,
        'sum' => $sum,
        'hash' => $hash,
        'duration_ms' => round((microtime(true) - $start) * 1000, 2),
        'pid' => getmypid(),
    ]);
});
