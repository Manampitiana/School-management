<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UpgradeRequest;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Carbon\Carbon;

class UpgradeRequestController extends Controller
{
    // ── POST /upgrade-request — Admin soumet une demande ─────────────────────
    public function store(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin') abort(403);

        $validated = $request->validate([
            'plan_id'   => 'required|exists:plans,id',
            'method'    => 'required|in:mvola,orange,virement,cheque',
            'reference' => 'nullable|string|max:100',
            'phone'     => 'nullable|string|max:20',
            'amount'    => 'required|numeric|min:1',
            'note'      => 'nullable|string|max:500',
        ]);

        // Vérif qu'il n'y a pas déjà une demande pending
        $existing = UpgradeRequest::where('user_id', $user->id)
            ->where('status', 'pending')
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Vous avez déjà une demande en attente de validation.',
            ], 422);
        }

        $request_obj = UpgradeRequest::create([
            ...$validated,
            'user_id' => $user->id,
        ]);

        return response()->json([
            'message' => 'Demande envoyée avec succès. Le Super Admin validera sous 24h.',
            'request' => $request_obj->load('plan'),
        ], 201);
    }

    // ── GET /upgrade-request/status — Admin vérifie le statut ────────────────
    public function status(Request $request)
    {
        $user = $request->user();

        $latest = UpgradeRequest::where('user_id', $user->id)
            ->with('plan')
            ->latest()
            ->first();

        return response()->json($latest);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // SUPER ADMIN
    // ══════════════════════════════════════════════════════════════════════════

    // ── GET /superadmin/upgrade-requests — Liste toutes les demandes ──────────
    public function index(Request $request)
    {
        if ($request->user()->role !== 'superadmin') abort(403);

        $query = UpgradeRequest::with(['user', 'plan', 'approvedBy'])
            ->latest();

        if ($request->status) {
            $query->where('status', $request->status);
        }

        $requests = $query->paginate(20);

        return response()->json($requests->through(fn($r) => [
            'id'          => $r->id,
            'school_name' => $r->user?->school_name,
            'admin_name'  => $r->user?->name,
            'admin_email' => $r->user?->email,
            'plan'        => $r->plan?->name,
            'plan_price'  => $r->plan?->price,
            'method'      => $r->method,
            'reference'   => $r->reference,
            'phone'       => $r->phone,
            'amount'      => $r->amount,
            'note'        => $r->note,
            'admin_note'  => $r->admin_note,
            'status'      => $r->status,
            'created_at'  => $r->created_at->format('d/m/Y H:i'),
            'approved_at' => $r->approved_at?->format('d/m/Y H:i'),
            'approved_by' => $r->approvedBy?->name,
        ]));
    }

    // ── POST /superadmin/upgrade-requests/{id}/approve ────────────────────────
    public function approve(Request $request, int $id)
    {
        if ($request->user()->role !== 'superadmin') abort(403);

        $request->validate(['admin_note' => 'nullable|string|max:500']);

        $upgradeRequest = UpgradeRequest::findOrFail($id);

        if ($upgradeRequest->status !== 'pending') {
            return response()->json(['message' => 'Demande déjà traitée'], 422);
        }

        // Activer le plan
        $plan = Plan::findOrFail($upgradeRequest->plan_id);

        // Annuler ancienne subscription
        Subscription::where('user_id', $upgradeRequest->user_id)
            ->whereIn('status', ['trial', 'active'])
            ->update(['status' => 'cancelled']);

        // Créer nouvelle subscription active
        Subscription::create([
            'user_id'       => $upgradeRequest->user_id,
            'plan_id'       => $plan->id,
            'status'        => 'active',
            'starts_at'     => Carbon::now(),
            'trial_ends_at' => null,
            'ends_at'       => Carbon::now()->addMonth(), // 1 mois
        ]);

        // Marquer comme approuvé
        $upgradeRequest->update([
            'status'      => 'approved',
            'approved_at' => Carbon::now(),
            'approved_by' => $request->user()->id,
            'admin_note'  => $request->admin_note,
        ]);

        return response()->json([
            'message' => "Plan {$plan->name} activé pour {$upgradeRequest->user?->school_name}",
        ]);
    }

    // ── POST /superadmin/upgrade-requests/{id}/reject ─────────────────────────
    public function reject(Request $request, int $id)
    {
        if ($request->user()->role !== 'superadmin') abort(403);

        $request->validate(['admin_note' => 'nullable|string|max:500']);

        $upgradeRequest = UpgradeRequest::findOrFail($id);

        if ($upgradeRequest->status !== 'pending') {
            return response()->json(['message' => 'Demande déjà traitée'], 422);
        }

        $upgradeRequest->update([
            'status'     => 'rejected',
            'admin_note' => $request->admin_note ?? 'Demande rejetée.',
        ]);

        return response()->json(['message' => 'Demande rejetée']);
    }
}