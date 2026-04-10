<?php
// ── app/Http/Middleware/CheckSubscription.php ─────────────────────────────────

namespace App\Http\Middleware;

use App\Models\Subscription;
use Carbon\Carbon;
use Closure;
use Illuminate\Http\Request;

class CheckSubscription
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        // Superadmin sy public routes → libre
        if (!$user || in_array($user->role, ['superadmin'])) {
            return $next($request);
        }

        // Teacher / Student / Parent → subscription an'ny admin azy no jerena
        $adminId = match($user->role) {
            'admin'  => $user->id,
            default  => $user->admin_id,
        };

        if (!$adminId) return $next($request);

        $sub = Subscription::where('user_id', $adminId)
            ->orderByDesc('created_at')
            ->first();

        // Tsy misy subscription → expired
        if (!$sub) {
            return response()->json([
                'error'   => 'subscription_required',
                'message' => 'Aucun abonnement actif. Veuillez souscrire à un plan.',
                'expired' => true,
            ], 403);
        }

        // Trial expiré
        if ($sub->status === 'trial' && $sub->trial_ends_at && Carbon::now()->gt($sub->trial_ends_at)) {
            $sub->update(['status' => 'expired']);
            return response()->json([
                'error'      => 'trial_expired',
                'message'    => "Votre essai gratuit a expiré.",
                'expired'    => true,
                'expired_at' => $sub->trial_ends_at?->format('d/m/Y'),
            ], 403);
        }

        // Active nefa ends_at < now() → expired
        if ($sub->status === 'active' && $sub->ends_at && Carbon::now()->gt($sub->ends_at)) {
            $sub->update(['status' => 'expired']);
            return response()->json([
                'error'      => 'subscription_expired',
                'message'    => 'Votre abonnement a expiré. Veuillez renouveler.',
                'expired'    => true,
                'expired_at' => $sub->ends_at?->format('d/m/Y'),
            ], 403);
        }

        // Suspendu, annulé, ou expiré
        if (in_array($sub->status, ['suspended', 'cancelled', 'expired'])) {
            return response()->json([
                'error'   => 'subscription_' . $sub->status,
                'message' => match($sub->status) {
                    'suspended' => 'Votre compte a été suspendu. Contactez le support.',
                    'cancelled' => 'Votre abonnement a été annulé.',
                    'expired'   => 'Votre abonnement a expiré. Veuillez renouveler.',
                    default     => 'Abonnement inactif.',
                },
                'expired' => true,
            ], 403);
        }

        // Plan gratuit (is_free) → libre foana, tsy misy expiration
        if ($sub->plan?->is_free) {
            return $next($request);
        }

        // Active sy tsy expiré → continue
        return $next($request);
    }
}