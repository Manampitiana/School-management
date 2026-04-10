<?php
// ── app/Http/Controllers/Api/SuperAdminController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Tenant;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class SuperAdminController extends Controller
{
    // ── Middleware: superadmin only ───────────────────────────────────────────
    private function checkSuperAdmin(Request $request): void
    {
        if ($request->user()->role !== 'superadmin') abort(403, 'Accès réservé au Super Admin');
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DASHBOARD — Stats globales
    // ══════════════════════════════════════════════════════════════════════════
    public function dashboard(Request $request)
    {
        $this->checkSuperAdmin($request);

        $totalSchools   = User::where('role', 'admin')->count();
        $activeSchools  = Subscription::where('status', 'active')->count();
        $trialSchools   = Subscription::where('status', 'trial')
            ->where('trial_ends_at', '>', now())->count();
        $expiredTrials  = Subscription::where('status', 'trial')
            ->where('trial_ends_at', '<', now())->count();
        $totalStudents  = User::where('role', 'student')->count();
        $totalTeachers  = User::where('role', 'teacher')->count();

        // MRR — Monthly Recurring Revenue
        $mrr = Subscription::where('status', 'active')
            ->join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->where('plans.is_free', false)
            ->sum('plans.price');

        // Croissance mensuelle (nouvelles écoles par mois)
        $monthlyGrowth = User::where('role', 'admin')
            ->selectRaw('YEAR(created_at) as year, MONTH(created_at) as month, COUNT(*) as count')
            ->groupBy('year', 'month')
            ->orderBy('year')->orderBy('month')
            ->get();

        // Répartition par plan
        $byPlan = Subscription::where('status', 'active')
            ->join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->selectRaw('plans.name, plans.slug, COUNT(*) as count, SUM(plans.price) as revenue')
            ->groupBy('plans.id', 'plans.name', 'plans.slug')
            ->get();

        // Écoles récentes (5 dernières)
        $recentSchools = User::where('role', 'admin')
            ->with(['subscription.plan'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($u) => [
                'id'           => $u->id,
                'name'         => $u->name,
                'school_name'  => $u->school_name,
                'email'        => $u->email,
                'created_at'   => $u->created_at->format('d/m/Y'),
                'plan'         => $u->subscription?->plan?->name ?? 'Aucun',
                'status'       => $u->subscription?->status ?? 'none',
            ]);

        return response()->json([
            'stats' => [
                'total_schools'   => $totalSchools,
                'active_schools'  => $activeSchools,
                'trial_schools'   => $trialSchools,
                'expired_trials'  => $expiredTrials,
                'total_students'  => $totalStudents,
                'total_teachers'  => $totalTeachers,
                'mrr'             => $mrr,
                'mrr_formatted'   => number_format($mrr, 0, ',', ' ') . ' Ar',
            ],
            'by_plan'        => $byPlan,
            'monthly_growth' => $monthlyGrowth,
            'recent_schools' => $recentSchools,
        ]);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // ÉCOLES — CRUD
    // ══════════════════════════════════════════════════════════════════════════
    public function schools(Request $request)
    {
        $this->checkSuperAdmin($request);

        $query = User::where('role', 'admin')
            ->with(['subscription.plan'])
            ->withCount([
                'students as student_count',
                'teachers as teacher_count',
            ]);

        // Filtres
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('school_name', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%");
            });
        }
        if ($request->status) {
            $query->whereHas('subscription', fn($q) => $q->where('status', $request->status));
        }
        if ($request->plan) {
            $query->whereHas('subscription.plan', fn($q) => $q->where('slug', $request->plan));
        }

        $schools = $query->latest()->paginate(20);

        return response()->json($schools->through(fn($u) => [
            'id'             => $u->id,
            'name'           => $u->name,
            'school_name'    => $u->school_name,
            'email'          => $u->email,
            'phone'          => $u->phone,
            'student_count'  => $u->student_count,
            'teacher_count'  => $u->teacher_count,
            'plan'           => $u->subscription?->plan?->name ?? 'Aucun',
            'plan_slug'      => $u->subscription?->plan?->slug ?? null,
            'sub_status'     => $u->subscription?->status ?? 'none',
            'trial_ends_at'  => $u->subscription?->trial_ends_at?->format('d/m/Y'),
            'created_at'     => $u->created_at->format('d/m/Y'),
        ]));
    }

    public function showSchool(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $admin = User::where('role', 'admin')
            ->with(['subscription.plan'])
            ->withCount(['students as student_count', 'teachers as teacher_count'])
            ->findOrFail($id);


        // $totalPayments = DB::table('payments')
        //     ->whereIn('student_id',
        //         DB::table('users')
        //             ->where('admin_id', $id)
        //             ->pluck('id')
        //     )
        //     ->sum('amount');
        $totalPayments = DB::table('upgrade_requests')
            ->where('user_id', $id)
            ->where('status', 'approved')
            ->sum('amount');

        return response()->json([
            'id'             => $admin->id,
            'name'           => $admin->name,
            'school_name'    => $admin->school_name,
            'email'          => $admin->email,
            'phone'          => $admin->phone,
            'address'        => $admin->address,
            'student_count'  => $admin->student_count,
            'teacher_count'  => $admin->teacher_count,
            'plan'           => $admin->subscription?->plan,
            'sub_status'     => $admin->subscription?->status,
            'trial_ends_at'  => $admin->subscription?->trial_ends_at?->format('d/m/Y'),
            'starts_at'      => $admin->subscription?->starts_at?->format('d/m/Y'),
            'total_payments' => $totalPayments,
            'created_at'     => $admin->created_at->format('d/m/Y'),
        ]);
    }

    // ── Changer le plan d'une école ───────────────────────────────────────────
    // public function changePlan(Request $request, int $id)
    // {
    //     $this->checkSuperAdmin($request);

    //     $request->validate(['plan_slug' => 'required|exists:plans,slug']);

    //     $admin = User::where('role', 'admin')->findOrFail($id);
    //     $plan  = Plan::where('slug', $request->plan_slug)->firstOrFail();

    //     $sub = Subscription::where('user_id', $admin->id)->first();
    //     if ($sub) {
    //         $sub->update([
    //             'plan_id' => $plan->id,
    //             'status'  => 'active',
    //             'suspended_at'   => null,
    //             'suspend_reason' => null,
    //         ]);
    //     } else {
    //         Subscription::create([
    //             'user_id'  => $admin->id,
    //             'plan_id'  => $plan->id,
    //             'status'   => 'active',
    //             'starts_at' => now(),
    //         ]);
    //     }

    //     return response()->json(['message' => "Plan changé vers {$plan->name}"]);
    // }

    public function changePlan(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);
        $request->validate(['plan_slug' => 'required|exists:plans,slug']);

        $admin = User::where('role', 'admin')->findOrFail($id);
        $plan  = Plan::where('slug', $request->plan_slug)->firstOrFail();

        $sub = Subscription::where('user_id', $admin->id)->first();

        $data = [
            'plan_id'        => $plan->id,
            'status'         => 'active',
            'suspended_at'   => null,
            'suspend_reason' => null,
            'starts_at'      => now(),
            // ← manampy ends_at: 1 mois raha tsy free
            'ends_at'        => $plan->is_free ? null : now()->addMonth(),
        ];

        if ($sub) {
            $sub->update($data);
        } else {
            Subscription::create(array_merge($data, ['user_id' => $admin->id]));
        }

        return response()->json(['message' => "Plan changé vers {$plan->name}"]);
    }

    // ── Suspendre une école ───────────────────────────────────────────────────
    public function suspend(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $request->validate(['reason' => 'nullable|string|max:500']);

        $admin = User::where('role', 'admin')->findOrFail($id);
        $sub   = Subscription::where('user_id', $admin->id)->firstOrFail();

        $sub->update([
            'status'         => 'suspended',
            'suspended_at'   => now(),
            'suspend_reason' => $request->reason ?? 'Suspension administrative',
        ]);

        return response()->json(['message' => "École {$admin->school_name} suspendue"]);
    }

    // ── Réactiver une école ───────────────────────────────────────────────────
    public function reactivate(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $admin = User::where('role', 'admin')->findOrFail($id);
        $sub   = Subscription::where('user_id', $admin->id)->firstOrFail();

        $sub->update([
            'status'         => 'active',
            'suspended_at'   => null,
            'suspend_reason' => null,
        ]);

        return response()->json(['message' => "École {$admin->school_name} réactivée"]);
    }

    // ── Supprimer une école (danger) ──────────────────────────────────────────
    public function deleteSchool(Request $request, int $id)
    {
        $this->checkSuperAdmin($request);

        $admin = User::where('role', 'admin')->findOrFail($id);

        // Supprimer toutes les données de l'école
        DB::transaction(function () use ($admin) {
            $adminId = $admin->id;
            // Supprimer dans l'ordre (FK constraints)
            DB::table('payments')->whereIn(
                'student_id',
                User::where('admin_id', $adminId)->pluck('id')
            )->delete();
            DB::table('fee_installments')->whereIn(
                'student_id',
                User::where('admin_id', $adminId)->pluck('id')
            )->delete();
            DB::table('fees')->where('admin_id', $adminId)->delete();
            DB::table('absences')->where('admin_id', $adminId)->delete();
            DB::table('grades')->where('admin_id', $adminId)->delete();
            DB::table('schedules')->where('admin_id', $adminId)->delete();
            DB::table('settings')->where('admin_id', $adminId)->delete();
            DB::table('subscriptions')->where('user_id', $adminId)->delete();
            User::where('admin_id', $adminId)->delete();
            $admin->delete();
        });

        return response()->json(['message' => 'École supprimée définitivement']);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // REVENUE — Stats financières plateforme
    // ══════════════════════════════════════════════════════════════════════════
    public function revenue(Request $request)
    {
        $this->checkSuperAdmin($request);

        $mrr = Subscription::where('status', 'active')
            ->join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->where('plans.is_free', false)
            ->sum('plans.price');

        $arr = $mrr * 12;

        // Évolution MRR (nouvelles souscriptions payantes par mois)
        $mrrEvolution = Subscription::join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->where('plans.is_free', false)
            ->where('subscriptions.status', 'active')
            ->selectRaw('YEAR(subscriptions.starts_at) as year, MONTH(subscriptions.starts_at) as month, SUM(plans.price) as mrr, COUNT(*) as count')
            ->groupBy('year', 'month')
            ->orderBy('year')->orderBy('month')
            ->get();

        // Répartition par plan
        $byPlan = Plan::withCount(['subscriptions as active_count' => fn($q) => $q->where('status', 'active')])
            ->get()
            ->map(fn($p) => [
                'name'         => $p->name,
                'slug'         => $p->slug,
                'price'        => $p->price,
                'active_count' => $p->active_count,
                'revenue'      => $p->price * $p->active_count,
            ]);

        return response()->json([
            'mrr'          => $mrr,
            'arr'          => $arr,
            'mrr_evolution' => $mrrEvolution,
            'by_plan'      => $byPlan,
        ]);
    }
}
