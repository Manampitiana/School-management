<?php
// ── app/Http/Controllers/Api/PlanManagementController.php ────────────────────

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;

class PlanManagementController extends Controller
{
    private function checkSuperAdmin(Request $request): void
    {
        if ($request->user()->role !== 'superadmin') abort(403);
    }

    // ── GET /superadmin/plans ─────────────────────────────────────────────────
    public function index(Request $request)
    {
        $this->checkSuperAdmin($request);

        $plans = Plan::withCount(['subscriptions as active_count' => fn($q) =>
                $q->whereIn('status', ['active', 'trial'])
            ])
            ->orderBy('sort_order')
            ->get();

        return response()->json($plans);
    }

    // ── POST /superadmin/plans ────────────────────────────────────────────────
    public function store(Request $request)
    {
        $this->checkSuperAdmin($request);

        $validated = $request->validate([
            'name'         => 'required|string|max:100',
            'slug'         => 'required|string|unique:plans,slug|max:50',
            'price'        => 'required|numeric|min:0',
            'currency'     => 'nullable|string|max:10',
            'period'       => 'nullable|string|max:20',
            'is_free'      => 'boolean',
            'is_contact'   => 'boolean',
            'highlighted'  => 'boolean',
            'max_students' => 'nullable|integer|min:1',
            'max_classes'  => 'nullable|integer|min:1',
            'features'     => 'nullable|array',
            'features.*'   => 'string',
            'sort_order'   => 'nullable|integer',
            'active'       => 'boolean',
        ]);

        $validated['features']   = json_encode($validated['features'] ?? []);
        $validated['currency'] ??= 'MGA';
        $validated['sort_order'] ??= Plan::max('sort_order') + 1;

        $plan = Plan::create($validated);

        return response()->json([
            'plan'    => $plan,
            'message' => "Plan {$plan->name} créé avec succès",
        ], 201);
    }

    // ── PUT /superadmin/plans/{id} ────────────────────────────────────────────
    public function update(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $plan = Plan::findOrFail($id);

        $validated = $request->validate([
            'name'         => 'sometimes|string|max:100',
            'price'        => 'sometimes|numeric|min:0',
            'currency'     => 'nullable|string|max:10',
            'period'       => 'nullable|string|max:20',
            'is_free'      => 'sometimes|boolean',
            'is_contact'   => 'sometimes|boolean',
            'highlighted'  => 'sometimes|boolean',
            'max_students' => 'nullable|integer|min:1',
            'max_classes'  => 'nullable|integer|min:1',
            'features'     => 'nullable|array',
            'features.*'   => 'string',
            'sort_order'   => 'nullable|integer',
            'active'       => 'sometimes|boolean',
        ]);

        if (isset($validated['features'])) {
            $validated['features'] = json_encode($validated['features']);
        }

        $plan->update($validated);

        return response()->json([
            'plan'    => $plan->fresh(),
            'message' => "Plan {$plan->name} mis à jour",
        ]);
    }

    // ── DELETE /superadmin/plans/{id} ─────────────────────────────────────────
    public function destroy(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $plan = Plan::findOrFail($id);

        // Vérif qu'aucune école active n'utilise ce plan
        $activeCount = $plan->subscriptions()
            ->whereIn('status', ['active', 'trial'])
            ->count();

        if ($activeCount > 0) {
            return response()->json([
                'error' => "Impossible de supprimer — {$activeCount} école(s) utilisent ce plan actuellement.",
            ], 422);
        }

        $plan->delete();

        return response()->json(['message' => "Plan {$plan->name} supprimé"]);
    }

    // ── POST /superadmin/plans/reorder ────────────────────────────────────────
    public function reorder(Request $request)
    {
        $this->checkSuperAdmin($request);

        $request->validate([
            'order'   => 'required|array',
            'order.*' => 'integer|exists:plans,id',
        ]);

        foreach ($request->order as $index => $planId) {
            Plan::where('id', $planId)->update(['sort_order' => $index + 1]);
        }

        return response()->json(['message' => 'Ordre mis à jour']);
    }
}