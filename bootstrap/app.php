<?php
// ── bootstrap/app.php — Laravel 11 ───────────────────────────────────────────
// Jereo ny file ary ampio ny withExceptions block:

use App\Http\Middleware\CheckSubscription;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
       $middleware->alias(['subscription' => CheckSubscription::class]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // ← AMPIO ITY BLOCK ITY
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'message' => 'Unauthenticated.'
                ], 401);
            }
            // Web routes → redirect login page React
            return redirect('/login');
        });
    })
    ->create();