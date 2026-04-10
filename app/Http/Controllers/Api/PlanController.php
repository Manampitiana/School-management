<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Carbon\Carbon;

class PlanController extends Controller
{
    // ── GET /plans — public, utilisé par Home.jsx ─────────────────────────────
    public function index()
    {
        $plans = Plan::where('active', true)
            ->orderBy('sort_order')
            ->get();
        return response()->json($plans);
    }

    // ── POST /subscribe — après register, choisir un plan ────────────────────
    public function subscribe(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:plans,id',
        ]);

        $user = $request->user();
        $plan = Plan::findOrFail($request->plan_id);

        // Annuler ancienne subscription si existe
        Subscription::where('user_id', $user->id)
            ->whereIn('status', ['trial', 'active'])
            ->update(['status' => 'cancelled']);

        // Créer nouvelle subscription
        $subscription = Subscription::create([
            'user_id'       => $user->id,
            'plan_id'       => $plan->id,
            'status'        => $plan->is_free ? 'active' : 'trial',
            'trial_ends_at' => $plan->is_free ? null : Carbon::now()->addDays(30),
            'starts_at'     => Carbon::now(),
            'ends_at'       => $plan->is_contact ? null
                : ($plan->is_free ? null
                    : Carbon::now()->addDays(30)), // trial 30j
        ]);

        return response()->json([
            'subscription' => $subscription->load('plan'),
            'message'      => $plan->is_contact
                ? 'Demande envoyée — notre équipe vous contactera sous 24h'
                : ($plan->is_free
                    ? 'Plan Starter activé'
                    : "Essai gratuit de 30 jours commencé — Plan {$plan->name}"),
        ], 201);
    }

    // ── GET /subscription — subscription actuelle de l'user ──────────────────
    public function current(Request $request)
    {
        $sub = Subscription::where('user_id', $request->user()->id)
            ->whereIn('status', ['trial', 'active'])
            ->latest()
            ->with('plan')
            ->first();

        if (!$sub) {
            return response()->json(['subscription' => null, 'plan' => null]);
        }

        // Check trial expiré
        if ($sub->status === 'trial' && $sub->trial_ends_at && $sub->trial_ends_at->isPast()) {
            $sub->update(['status' => 'expired']);
            return response()->json(['subscription' => $sub, 'plan' => $sub->plan, 'expired' => true]);
        }

        return response()->json([
            'subscription' => $sub,
            'plan'         => $sub->plan,
            'days_left'    => $sub->trial_ends_at ? Carbon::now()->diffInDays($sub->trial_ends_at, false) : null,
        ]);
    }
}