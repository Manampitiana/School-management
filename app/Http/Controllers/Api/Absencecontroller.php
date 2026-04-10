<?php
// app/Http/Controllers/Api/AbsenceController.php

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\{Absence, User, Classe, AcademicYear};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AbsenceController extends Controller
{
    // ── GET /absences ────────────────────────────────────────────────────────
    public function index(Request $request)
{
    $adminId = AdminContext::id();
    $currentYear = currentAcademicYear();

    $query = Absence::with([
        'student:id,name,matricule,class_id',
        'student.classe:id,name',
        'recorder:id,name',
    ])
    ->where([
        'admin_id' => $adminId,
        'academic_year_id' => $currentYear?->id,
    ])
    ->orderByDesc('date');

    // Filter par classe
    if ($request->class_id) {
        $query->where('class_id', $request->class_id);
    }

    // Filter par student
    if ($request->student_id) {
        $query->where('student_id', $request->student_id);
    }

    // Filter par date
    if ($request->date) {
        $query->whereDate('date', $request->date);
    }

    // Filter justified / non justified
    if ($request->justified !== null && $request->justified !== '') {
        $query->where(
            'justified',
            filter_var($request->justified, FILTER_VALIDATE_BOOLEAN)
        );
    }

    // Filter par mois
    if ($request->month) {
        $query->whereMonth('date', $request->month)
              ->whereYear('date', $request->year ?? date('Y'));
    }

    return response()->json($query->paginate(30));
}

    // ── POST /absences ───────────────────────────────────────────────────────
    public function store(Request $request)
    {
        $request->validate([
            'student_id'    => 'required|exists:users,id',
            'class_id'      => 'required|exists:classes,id',
            'date'          => 'required|date',
            'period'        => 'in:matin,apres-midi,journee,heure',
            'justified'     => 'boolean',
            'justification' => 'nullable|string|max:255',
            'notes'         => 'nullable|string',
        ]);

        $absence = Absence::create([
            ...$request->only(['student_id','class_id','subject_id','date','period','start_time','end_time','justified','justification','notes']),
            'recorded_by' => $request->user()->id,
            'admin_id'    => AdminContext::id(),
            'academic_year_id' => currentAcademicYear()?->id,
        ]);

        return response()->json($absence->load('student:id,name,matricule', 'recorder:id,name'), 201);
    }

    // ── POST /absences/bulk ──────────────────────────────────────────────────
    // Marquer plusieurs élèves absents en même temps (fiche de présence)
    public function bulk(Request $request)
    {
        $request->validate([
            'class_id'   => 'required|exists:classes,id',
            'date'       => 'required|date',
            'period'     => 'in:matin,apres-midi,journee,heure',
            'absences'   => 'required|array',
            'absences.*' => 'exists:users,id',
        ]);

        $created = 0;
        foreach ($request->absences as $studentId) {
            Absence::firstOrCreate(
                [
                    'student_id' => $studentId,
                    'class_id'   => $request->class_id,
                    'date'       => $request->date,
                    'period'     => $request->period ?? 'journee',
                ],
                [
                    'recorded_by' => $request->user()->id, 
                    'admin_id'=>AdminContext::id(),
                    'academic_year_id' => currentAcademicYear()?->id,
                ]
            );
            $created++;
        }

        return response()->json(['created' => $created, 'message' => "{$created} absence(s) enregistrée(s)"]);
    }

    // ── PUT /absences/{id} ───────────────────────────────────────────────────
    public function update(Request $request, $id)
    {
        $absence = Absence::findOrFail($id);
        $request->validate([
            'justified'     => 'boolean',
            'justification' => 'nullable|string|max:255',
            'notes'         => 'nullable|string',
        ]);
        $absence->update($request->only(['justified','justification','notes','period']));
        return response()->json($absence->fresh('student:id,name', 'recorder:id,name'));
    }

    // ── DELETE /absences/{id} ────────────────────────────────────────────────
    public function destroy($id)
    {
        Absence::findOrFail($id)->delete();
        return response()->json(['message' => 'Absence supprimée']);
    }

    // ── GET /absences/summary ────────────────────────────────────────────────
    public function summary(Request $request)
    {
        $classId = $request->class_id;
        $month   = $request->month ?? Carbon::now()->month;
        $year    = $request->year  ?? Carbon::now()->year;

        $query = Absence::whereMonth('date', $month)->whereYear('date', $year)->where('admin_id', AdminContext::id());
        if ($classId) $query->where('class_id', $classId);

        $byStudent = $query->select(
                'student_id',
                DB::raw('COUNT(*) as total'),
                DB::raw('SUM(justified) as justified'),
                DB::raw('SUM(NOT justified) as unjustified')
            )
            ->groupBy('student_id')
            ->with('student:id,name,matricule,class_id', 'student.classe:id,name')
            ->get()
            ->map(fn($a) => [
                'student_id'   => $a->student_id,
                'student_name' => $a->student?->name,
                'matricule'    => $a->student?->matricule,
                'class_name'   => $a->student?->classe?->name,
                'total'        => (int)$a->total,
                'justified'    => (int)$a->justified,
                'unjustified'  => (int)$a->unjustified,
            ]);

        return response()->json([
            'month'      => $month,
            'year'       => $year,
            'by_student' => $byStudent,
            'total'      => $byStudent->sum('total'),
        ]);
    }

    // ── GET /absences/student/{id} ───────────────────────────────────────────
    public function studentAbsences($id)
    {
        $currentYear = currentAcademicYear();

    $absences = Absence::where('student_id', $id)
        ->where('academic_year_id', $currentYear?->id)
        ->where('admin_id', AdminContext::id())
        ->with('recorder:id,name')
        ->orderByDesc('date')
        ->get();

    $total       = $absences->count();
    $justified   = $absences->where('justified', true)->count();
    $unjustified = $total - $justified;

    return response()->json([
        'academic_year' => $currentYear?->name,
        'absences'      => $absences,
        'total'         => $total,
        'justified'     => $justified,
        'unjustified'   => $unjustified,
    ]);
    }
}