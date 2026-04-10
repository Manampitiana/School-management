<?php

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\User;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    // ── GET /grades?class_id=X&term=T1&subject=Maths ──────────
   public function index(Request $request)
    {
        $currentYear = currentAcademicYear();
        
        $query = Grade::with([
            'student:id,name,matricule,class_id',
            'student.classe:id,name',
            'teacher:id,name',
        ])->where('admin_id', AdminContext::id());

        // Filter by active academic year
        if ($currentYear) {
            $query->where('academic_year_id', $currentYear->id);
        }

        if ($request->class_id)   $query->where('class_id',  $request->class_id);
        if ($request->student_id) $query->where('student_id',$request->student_id);
        if ($request->term)       $query->where('term',       $request->term);
        if ($request->subject)    $query->where('subject',    $request->subject);
        if ($request->type)       $query->where('type',       $request->type);

        // ✅ Fix: teacher_id filter — ho an'ny ManageGrades (teacher mijery notes azy)
        if ($request->teacher_id) $query->where('teacher_id', $request->teacher_id);

        $grades = $query->orderBy('date', 'desc')->get();

        return response()->json($grades);
    }

    // ── POST /grades — ajouter une note ───────────────────────
    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id'  => 'required|exists:users,id',
            'class_id'    => 'required|exists:classes,id',
            'teacher_id'  => 'nullable|exists:users,id',
            'subject'     => 'required|string|max:100',
            'title'       => 'required|string|max:150',
            'type'        => 'required|in:Devoir,Examen,Interro,Oral,TP',
            'score'       => 'required|numeric|min:0|max:20',
            'max_score'   => 'nullable|numeric|min:1',
            'coefficient' => 'nullable|numeric|min:0.5|max:10',
            'term'        => 'required|in:T1,T2,T3',
            'date'        => 'required|date',
            'comment'     => 'nullable|string|max:500',
        ]);

        $validated['max_score']   ??= 20;
        $validated['coefficient'] ??= 1;
        $validated['academic_year_id'] = currentAcademicYear()?->id;
        $validated['admin_id']          = AdminContext::id();

        $grade = Grade::create($validated);

        return response()->json([
            'grade'   => $grade->load(['student:id,name,matricule', 'teacher:id,name']),
            'message' => 'Note ajoutée avec succès',
        ], 201);
    }

    // ── POST /grades/bulk — ajouter note pour toute une classe ─
    public function bulk(Request $request)
    {
        $request->validate([
            'class_id'    => 'required|exists:classes,id',
            'teacher_id'  => 'nullable|exists:users,id',
            'subject'     => 'required|string|max:100',
            'title'       => 'required|string|max:150',
            'type'        => 'required|in:Devoir,Examen,Interro,Oral,TP',
            'max_score'   => 'nullable|numeric|min:1',
            'coefficient' => 'nullable|numeric',
            'term'        => 'required|in:T1,T2,T3',
            'date'        => 'required|date',
            'grades'      => 'required|array',
            'grades.*.student_id' => 'required|exists:users,id',
            'grades.*.score'      => 'required|numeric|min:0|max:20',
            'grades.*.comment'    => 'nullable|string|max:500',
        ]);

        $academicYearId = currentAcademicYear()?->id;
        $created = [];
        
        foreach ($request->grades as $g) {
            $created[] = Grade::create([
                'student_id'  => $g['student_id'],
                'class_id'    => $request->class_id,
                'teacher_id'  => $request->teacher_id,
                'subject'     => $request->subject,
                'title'       => $request->title,
                'type'        => $request->type,
                'score'       => $g['score'],
                'max_score'   => $request->max_score ?? 20,
                'coefficient' => $request->coefficient ?? 1,
                'term'        => $request->term,
                'date'        => $request->date,
                'comment'     => $g['comment'] ?? null,
                'academic_year_id' => $academicYearId,
                'admin_id'         => AdminContext::id(),
            ]);
        }

        return response()->json([
            'grades'  => $created,
            'message' => count($created) . ' notes ajoutées avec succès',
        ], 201);
    }

    // ── PUT /grades/{id} ──────────────────────────────────────
    public function update(Request $request, $id)
    {
        // $grade = Grade::findOrFail($id);
        $grade = Grade::where('admin_id', AdminContext::id())->findOrFail($id);

        $validated = $request->validate([
            'teacher_id'  => 'nullable|exists:users,id',
            'subject'     => 'sometimes|string|max:100',
            'title'       => 'sometimes|string|max:150',
            'type'        => 'sometimes|in:Devoir,Examen,Interro,Oral,TP',
            'score'       => 'sometimes|numeric|min:0|max:20',
            'max_score'   => 'nullable|numeric|min:1',
            'coefficient' => 'nullable|numeric|min:0.5|max:10',
            'term'        => 'sometimes|in:T1,T2,T3',
            'date'        => 'sometimes|date',
            'comment'     => 'nullable|string|max:500',
        ]);

        $grade->update($validated);

        return response()->json([
            'grade'   => $grade->fresh()->load(['student:id,name,matricule', 'teacher:id,name']),
            'message' => 'Note modifiée avec succès',
        ]);
    }

    // ── DELETE /grades/{id} ───────────────────────────────────
    public function destroy($id)
    {
        // Grade::findOrFail($id)->delete();
        Grade::where('admin_id', AdminContext::id())->findOrFail($id)->delete();
        return response()->json(['message' => 'Note supprimée avec succès']);
    }

    // ── GET /students/{id}/grades — ho an'ny student ──────────
    public function studentGrades($studentId)
    {
        $student = User::where('role', 'student')->findOrFail($studentId);
        $currentYear = currentAcademicYear();

        $gradesQuery = Grade::where('student_id', $studentId)
            ->with('teacher:id,name')
            ->orderBy('date', 'desc');

        // Filter by active academic year
        if ($currentYear) {
            $gradesQuery->where('academic_year_id', $currentYear->id);
        }

        $grades = $gradesQuery->get()
            ->map(fn($g) => [
                'id'           => $g->id,
                'subject_name' => $g->subject,
                'title'        => $g->title,
                'type'         => $g->type,
                'score'        => $g->score,
                'max_score'    => $g->max_score,
                'coefficient'  => $g->coefficient,
                'term'         => $g->term,
                'date'         => $g->date->format('Y-m-d'),
                'comment'      => $g->comment,
                'teacher_name' => $g->teacher?->name,
                'average'      => $g->score, // moyenne individuelle
            ]);

        // Moyenne générale par matière
        $bySubject = $grades->groupBy('subject_name')->map(function ($sg) {
            $totalScore = $sg->sum(fn($g) => $g['score'] * $g['coefficient']);
            $totalCoef  = $sg->sum(fn($g) => $g['coefficient']);
            return $totalCoef ? round($totalScore / $totalCoef, 2) : 0;
        });

        return response()->json([
            'grades'     => $grades,
            'subjects'   => $grades->pluck('subject_name')->unique()->values(),
            'by_subject' => $bySubject,
            'general_average' => $grades->count()
                ? round(
                    $grades->sum(fn($g) => $g['score'] * $g['coefficient']) /
                    max(1, $grades->sum(fn($g) => $g['coefficient'])),
                    2
                  )
                : 0,
        ]);
    }
}