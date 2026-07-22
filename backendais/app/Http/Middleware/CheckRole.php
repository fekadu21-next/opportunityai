<?php

namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        if (! $request->user() || ! $request->user()->role || strtolower($request->user()->role->name) !== strtolower($role)) {
            return response()->json(['message' => 'Unauthorized. Restricted to ' . $role . ' role.'], 403);
        }

        return $next($request);
    }
}
