<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fee;
use App\Models\FeeInstallment;
use App\Models\Payment;
use App\Models\User;
use App\Models\AcademicYear;
use App\Helpers\AdminContext;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    // ── Helper: active year filtré par admin ──────────────────────────────────
    private function activeYear(): ?AcademicYear
    {
        return AcademicYear::where('is_active', true)
            ->where('admin_id', AdminContext::id())
            ->first();
    }

    // ── Helper: finance check ─────────────────────────────────────────────────
    private function checkFinance(): ?object
    {
        $check = PlanLimitService::check(AdminContext::id(), 'finance');
        if (!$check['allowed']) {
            return response()->json([
                'error'   => 'feature_locked',
                'message' => $check['reason'],
                'upgrade' => true,
            ], 403);
        }
        return null;
    }

    // ── GET /payments/student/{studentId} ─────────────────────────────────────
    public function studentSummary(Request $request, int $studentId)
    {
        $this->authorizeView($request->user(), $studentId);

        $year = $this->activeYear();
        if (!$year) return response()->json(['error' => 'Aucune année active'], 404);

        $student = User::with('classe:id,name')->findOrFail($studentId);

        $installments = FeeInstallment::with(['fee', 'payments'])
            ->where('student_id', $studentId)
            ->where('academic_year_id', $year->id)
            ->orderBy('due_date')
            ->get();

        $totalDue   = $installments->sum('amount');
        $totalPaid  = $installments->sum('amount_paid');
        $totalRest  = max(0, $totalDue - $totalPaid);
        $isUpToDate = $totalRest == 0;

        $schedule = $installments->map(fn($i) => [
            'id'          => $i->id,
            'label'       => $i->label,
            'fee_type'    => $i->fee?->type,
            'fee_label'   => $i->fee?->label,
            'amount'      => $i->amount,
            'amount_paid' => $i->amount_paid,
            'remain'      => max(0, $i->amount - $i->amount_paid),
            'due_date'    => $i->due_date?->format('d/m/Y'),
            'status'      => $i->status,
            'payments'    => $i->payments->map(fn($p) => [
                'id'             => $p->id,
                'amount'         => $p->amount,
                'method'         => $p->method,
                'reference'      => $p->reference,
                'transaction_id' => $p->transaction_id,
                'paid_at'        => $p->paid_at?->format('d/m/Y H:i'),
                'notes'          => $p->notes,
                'installment'    => ['fee' => ['type' => $i->fee?->type]],
            ]),
        ]);

        return response()->json([
            'student'       => [
                'id'        => $student->id,
                'name'      => $student->name,
                'matricule' => $student->matricule,
                'class'     => $student->classe?->name,
            ],
            'academic_year' => $year->name,
            'summary' => [
                'total_due'     => $totalDue,
                'total_paid'    => $totalPaid,
                'total_rest'    => $totalRest,
                'is_up_to_date' => $isUpToDate,
                'progress_pct'  => $totalDue > 0 ? round(($totalPaid / $totalDue) * 100) : 0,
            ],
            'schedule' => $schedule,
        ]);
    }

    // ── GET /payments ─────────────────────────────────────────────────────────
    public function index(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $year = $this->activeYear();

        $query = Payment::with([
            'student:id,name,matricule,class_id',
            'student.classe:id,name',
            'receiver:id,name',
            'installment:id,label,fee_id',
            'installment.fee:id,label,type',
        ])
            ->where('academic_year_id', $year?->id)
            ->whereHas('student', fn($q) => $q->where('admin_id', AdminContext::id()))
            ->orderByDesc('paid_at');

        if ($request->student_id) $query->where('student_id', $request->student_id);
        if ($request->method)     $query->where('method', $request->method);
        if ($request->status)     $query->where('status', $request->status);
        if ($request->fee_type) {
            $query->whereHas('installment.fee', fn($q) => $q->where('type', $request->fee_type));
        }

        return response()->json($query->paginate(20));
    }

    // ── GET /finance/overview ─────────────────────────────────────────────────
    public function adminOverview(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $year    = $this->activeYear();
        $adminId = AdminContext::id();

        if (!$year) {
            return response()->json([
                'academic_year' => null,
                'summary' => [
                    'total_due'      => 0,
                    'total_paid'     => 0,
                    'total_rest'     => 0,
                    'total_students' => 0,
                    'paid_students'  => 0,
                    'progress_pct'   => 0,
                ],
                'by_method' => [],
                'monthly'   => [],
                'overdue'   => [],
            ]);
        }

        $installments = FeeInstallment::where('academic_year_id', $year->id)
            ->whereHas('student', fn($q) => $q->where('admin_id', $adminId))
            ->get();

        $payments = Payment::where('academic_year_id', $year->id)
            ->where('status', 'paid')
            ->whereHas('student', fn($q) => $q->where('admin_id', $adminId))
            ->get();

        $totalDue  = $installments->sum('amount');
        $totalPaid = $payments->sum('amount');
        $totalRest = max(0, $totalDue - $totalPaid);

        $byMethod = $payments->groupBy('method')->map(fn($g) => [
            'count'  => $g->count(),
            'amount' => $g->sum('amount'),
        ]);

        $overdue = FeeInstallment::with('student:id,name,matricule,class_id')
            ->where('academic_year_id', $year->id)
            ->whereHas('student', fn($q) => $q->where('admin_id', $adminId))
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->where('amount_paid', '<', DB::raw('amount'))
            ->orderByDesc(DB::raw('amount - amount_paid'))
            ->limit(10)
            ->get()
            ->map(fn($i) => [
                'student'   => $i->student?->name,
                'matricule' => $i->student?->matricule,
                'label'     => $i->label,
                'remain'    => $i->amount - $i->amount_paid,
                'due_date'  => $i->due_date?->format('d/m/Y'),
            ]);

        $monthly = Payment::where('academic_year_id', $year->id)
            ->where('status', 'paid')
            ->whereHas('student', fn($q) => $q->where('admin_id', $adminId))
            ->selectRaw('MONTH(paid_at) as month, SUM(amount) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->keyBy('month')
            ->map(fn($r) => $r->total);

        return response()->json([
            'academic_year' => $year->name,
            'summary' => [
                'total_due'      => $totalDue,
                'total_paid'     => $totalPaid,
                'total_rest'     => $totalRest,
                'total_students' => $installments->pluck('student_id')->unique()->count(),
                'paid_students'  => $installments->where('status', 'paid')->pluck('student_id')->unique()->count(),
                'progress_pct'   => $totalDue > 0 ? round(($totalPaid / $totalDue) * 100) : 0,
            ],
            'by_method' => $byMethod,
            'monthly'   => $monthly,
            'overdue'   => $overdue,
        ]);
    }

    // ── POST /payments ────────────────────────────────────────────────────────
    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $data = $request->validate([
            'student_id'         => 'required|exists:users,id',
            'fee_installment_id' => 'required|exists:fee_installments,id',
            'amount'             => 'required|numeric|min:1',
            'method'             => 'required|in:cash,momo,bank,cheque,autre',
            'transaction_id'     => 'nullable|string|max:100',
            'notes'              => 'nullable|string|max:500',
            'paid_at'            => 'nullable|date',
        ]);

        $student = User::where('id', $data['student_id'])
            ->where('admin_id', AdminContext::id())
            ->firstOrFail();

        $installment = FeeInstallment::findOrFail($data['fee_installment_id']);
        $remain      = $installment->amount - $installment->amount_paid;

        if ($data['amount'] > $remain + 0.01) {
            return response()->json(['error' => "Montant supérieur au reste dû ({$remain} Ar)"], 422);
        }

        $year = $this->activeYear();

        $payment = Payment::create([
            ...$data,
            'academic_year_id' => $year->id,
            'received_by'      => $request->user()->id,
            'status'           => 'paid',
            'paid_at'          => $data['paid_at'] ?? now(),
            'admin_id'         => AdminContext::id(),
        ]);

        $newPaid = $installment->amount_paid + $payment->amount;
        $installment->update([
            'amount_paid' => $newPaid,
            'status'      => $newPaid >= $installment->amount ? 'paid' : 'partial',
        ]);

        return response()->json([
            'message'   => 'Paiement enregistré avec succès',
            'payment'   => $payment->load(['student:id,name', 'receiver:id,name']),
            'reference' => $payment->reference,
        ], 201);
    }

    // ── GET /payments/export ──────────────────────────────────────────────────
    public function exportCsv(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $year    = $this->activeYear();
        $adminId = AdminContext::id();

        $query = Payment::with([
            'student:id,name,matricule,class_id',
            'student.classe:id,name',
            'receiver:id,name',
            'installment:id,label,fee_id',
            'installment.fee:id,label,type',
        ])
            ->where('academic_year_id', $year?->id)
            ->whereHas('student', fn($q) => $q->where('admin_id', $adminId))
            ->orderByDesc('paid_at');

        if ($request->method)     $query->where('method', $request->method);
        if ($request->status)     $query->where('status', $request->status);
        if ($request->student_id) $query->where('student_id', $request->student_id);
        if ($request->fee_type) {
            $query->whereHas('installment.fee', fn($q) => $q->where('type', $request->fee_type));
        }

        $payments = $query->get();

        $TYPE_LABELS   = ['scolarite' => 'Frais de scolarite', 'mensuel' => 'Ecolage mensuel', 'inscription' => 'Frais inscription', 'cantine' => 'Cantine', 'transport' => 'Transport', 'tenue' => 'Tenue scolaire', 'autre' => 'Autre'];
        $METHOD_LABELS = ['cash' => 'Especes', 'momo' => 'Mobile Money', 'bank' => 'Virement', 'cheque' => 'Cheque', 'autre' => 'Autre'];

        $csv = chr(0xEF) . chr(0xBB) . chr(0xBF);
        $csv .= implode(';', ['Reference', 'Eleve', 'Matricule', 'Classe', 'Echeance', 'Type de frais', 'Methode', 'Montant (Ar)', 'Statut', 'Transaction ID', 'Recu par', 'Date de paiement', 'Annee scolaire', 'Notes']) . "\n";

        foreach ($payments as $p) {
            $row = [
                $p->reference ?? '',
                $p->student?->name ?? '',
                $p->student?->matricule ?? '',
                $p->student?->classe?->name ?? '',
                $p->installment?->label ?? '',
                $TYPE_LABELS[$p->installment?->fee?->type ?? ''] ?? '',
                $METHOD_LABELS[$p->method] ?? $p->method ?? '',
                number_format($p->amount, 2, '.', ''),
                match ($p->status) {
                    'paid'      => 'Paye',
                    'partial'   => 'Partiel',
                    'pending'   => 'En attente',
                    'cancelled' => 'Annule',
                    default     => $p->status ?? ''
                },
                $p->transaction_id ?? '',
                $p->receiver?->name ?? '',
                $p->paid_at?->format('d/m/Y H:i') ?? '',
                $year?->name ?? '',
                $p->notes ?? '',
            ];
            $escaped = array_map(fn($v) => '"' . str_replace('"', '""', $v) . '"', $row);
            $csv .= implode(';', $escaped) . "\n";
        }

        return response()->make($csv, 200, [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="paiements_' . now()->format('Y-m-d') . '.csv"',
            'Cache-Control'       => 'no-cache, no-store, must-revalidate',
        ]);
    }

    // ── GET /payments/{id}/recu ───────────────────────────────────────────────
    public function recu(Request $request, int $id)
    {
        $payment = Payment::with([
            'student:id,name,matricule,class_id',
            'student.classe:id,name',
            'installment:id,label,amount,fee_id',
            'installment.fee:id,label,type',
            'receiver:id,name',
            'academicYear:id,name',
        ])->findOrFail($id);

        $user = $request->user();
        if (
            !in_array($user->role, ['admin'])
            && $payment->student_id !== $user->id
            && $payment->student->parent_id !== $user->id
        ) abort(403);

        $adminId = AdminContext::id();

        return response()->json([
            'payment'        => $payment,
            'school_name'    => \App\Models\Setting::get('school_name', 'Établissement Scolaire', $adminId),
            'school_address' => \App\Models\Setting::get('school_address', '', $adminId),
            'school_phone'   => \App\Models\Setting::get('school_phone', '', $adminId),
            'school_logo'    => \App\Models\Setting::get('school_logo', '', $adminId),
        ]);
    }

    // ── POST /fees ────────────────────────────────────────────────────────────
    public function createFee(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $activeYear = $this->activeYear();

        $data = $request->validate([
            'class_id'         => 'nullable|exists:classes,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'label'            => 'required|string|max:200',
            'amount'           => 'required|numeric|min:1',
            'type'             => 'required|in:scolarite,mensuel,inscription,cantine,transport,tenue,autre',
            'description'      => 'nullable|string',
        ]);

        $data['academic_year_id'] = $data['academic_year_id'] ?? $activeYear?->id;
        $data['admin_id']         = AdminContext::id();

        if (!$data['academic_year_id']) {
            return response()->json([
                'message' => 'Aucune année scolaire active.',
                'errors'  => ['academic_year_id' => ['Aucune année scolaire active']],
            ], 422);
        }

        $fee = Fee::create($data);

        return response()->json([...$fee->toArray(), 'class_name' => $fee->classe?->name], 201);
    }

    // ── POST /fees/{feeId}/assign ─────────────────────────────────────────────
    public function assignToStudents(Request $request, int $feeId)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $fee = Fee::where('admin_id', AdminContext::id())->findOrFail($feeId);

        $request->validate([
            'installments'            => 'required|array|min:1',
            'installments.*.label'    => 'required|string',
            'installments.*.amount'   => 'required|numeric|min:1',
            'installments.*.due_date' => 'nullable|date',
        ]);

        $students = User::where('class_id', $fee->class_id)
            ->where('role', 'student')
            ->where('admin_id', AdminContext::id())
            ->get();

        $created = 0;
        foreach ($students as $student) {
            foreach ($request->installments as $inst) {
                FeeInstallment::firstOrCreate(
                    ['fee_id' => $fee->id, 'student_id' => $student->id, 'academic_year_id' => $fee->academic_year_id, 'label' => $inst['label']],
                    ['amount' => $inst['amount'], 'due_date' => $inst['due_date'] ?? null, 'status' => 'pending', 'admin_id' => AdminContext::id()]
                );
                $created++;
            }
        }

        return response()->json(['message' => "Échéances créées pour {$students->count()} élèves", 'created' => $created]);
    }

    // ── GET /fees ─────────────────────────────────────────────────────────────
    public function indexFees(Request $request)
    {
        if ($r = $this->checkFinance()) return $r;

        $year  = $this->activeYear();
        $query = Fee::with('classe:id,name')
            ->where('admin_id', AdminContext::id());

        if ($year)              $query->where('academic_year_id', $year->id);
        if ($request->class_id) $query->where('class_id', $request->class_id);
        if ($request->type)     $query->where('type', $request->type);

        $fees = $query->orderBy('type')->get()->map(fn($f) => [
            'id'               => $f->id,
            'label'            => $f->label,
            'amount'           => (float) $f->amount,
            'type'             => $f->type,
            'description'      => $f->description,
            'is_active'        => $f->is_active,
            'class_id'         => $f->class_id,
            'academic_year_id' => $f->academic_year_id,
            'class_name'       => $f->classe?->name,
            'created_at'       => $f->created_at,
        ]);

        return response()->json($fees);
    }

    // ── PUT /fees/{id} ────────────────────────────────────────────────────────
    public function updateFee(Request $request, int $id)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $fee = Fee::where('admin_id', AdminContext::id())->findOrFail($id);
        $fee->update($request->validate([
            'label'       => 'sometimes|string|max:200',
            'amount'      => 'sometimes|numeric|min:1',
            'type'        => 'sometimes|in:scolarite,mensuel,inscription,cantine,transport,tenue,autre',
            'class_id'    => 'nullable|exists:classes,id',
            'description' => 'nullable|string',
            'is_active'   => 'sometimes|boolean',
        ]));

        return response()->json([...$fee->fresh()->toArray(), 'class_name' => $fee->classe?->name]);
    }

    // ── DELETE /fees/{id} ─────────────────────────────────────────────────────
    public function deleteFee(Request $request, int $id)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkFinance()) return $r;

        $fee = Fee::where('admin_id', AdminContext::id())->findOrFail($id);

        $paidInstallments = FeeInstallment::where('fee_id', $fee->id)
            ->where('amount_paid', '>', 0)
            ->count();

        if ($paidInstallments > 0) {
            $fee->update(['is_active' => false]);
            return response()->json([
                'message' => "Tarif désactivé (non supprimé car {$paidInstallments} paiement(s) enregistré(s)).",
                'action'  => 'deactivated',
            ]);
        }

        FeeInstallment::where('fee_id', $fee->id)->delete();
        $fee->delete();

        return response()->json([
            'message' => 'Tarif supprimé définitivement.',
            'action'  => 'deleted',
        ]);
    }

    // ── Authorization ─────────────────────────────────────────────────────────
    private function authorizeView(User $user, int $studentId): void
    {
        if ($user->role === 'admin') return;
        if ($user->role === 'student' && $user->id === $studentId) return;
        if ($user->role === 'parent') {
            if (User::where('id', $studentId)->where('parent_id', $user->id)->exists()) return;
        }
        abort(403);
    }
}