<?php

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Classe;
use App\Models\Grade;

class StudentClasseController extends Controller
{
    /**
     * GET /students/{id}/classe
     */
    public function studentClasse($studentId)
    {
        $currentYear = currentAcademicYear();
        $adminId = AdminContext::id();

        $student = User::where('role', 'student')
            ->findOrFail($studentId);

        if (!$student->class_id) {
            return response()->json(['message' => 'Aucune classe assignée'], 404);
        }

        // ── Fetch classe + teacher (phone sy subject ampiasaina) ──
        // $classe = Classe::with([
        //     'teacher:id,name,email,phone,subject,avatar',
        // ])->findOrFail($student->class_id);
        $classe = Classe::where('admin_id', $adminId)
            ->where('academic_year_id', $currentYear?->id)
            ->with([
                'teacher:id,name,email,phone,subject,avatar',
                'academicYear:id,name'
            ])
            ->findOrFail($student->class_id);

        // ── Students rehetra amin'ity classe ity ──────────────────
        $students = User::where('role', 'student')
            ->where('class_id', $classe->id)
            ->select('id', 'name', 'matricule', 'gender', 'avatar', 'class_id')
            ->get()
            ->map(function ($s) use ($currentYear) {
                // Moyenne générale avy amin'ny grades table
                // $grades = Grade::where('student_id', $s->id)->get();
                $grades = Grade::where('student_id', $s->id)
                    ->where('academic_year_id', $currentYear?->id)
                    ->get();
                $avg = null;
                if ($grades->count() > 0) {
                    $totalScore = $grades->sum(fn($g) => $g->score * $g->coefficient);
                    $totalCoef  = $grades->sum(fn($g) => $g->coefficient);
                    $avg = $totalCoef ? round($totalScore / $totalCoef, 2) : null;
                }
                return [
                    'id'        => $s->id,
                    'name'      => $s->name,
                    'matricule' => $s->matricule,
                    'gender'    => $s->gender ?? 'M',
                    'avatar'    => $s->avatar,
                    'average'   => $avg,
                    'rank'      => null, // calculé ci-dessous
                ];
            });

        // ── Calcul des rangs ──────────────────────────────────────
        $withAvg    = $students->filter(fn($s) => $s['average'] !== null)
                               ->sortByDesc('average')
                               ->values()
                               ->map(function ($s, $i) {
                                   $s['rank'] = $i + 1;
                                   return $s;
                               });

        $withoutAvg = $students->filter(fn($s) => $s['average'] === null)
                               ->values();

        $allStudents = $withAvg->concat($withoutAvg)->values();

        // ── Réponse mifanaraka amin'ny ClasseController ───────────
        $teacherSubjects = null;
        if ($classe->teacher) {
            $teacherSubjects = \App\Models\Schedule::where('teacher_id', $classe->teacher->id)
                ->where('class_id', $classe->id)
                ->distinct()
                ->pluck('subject')
                ->filter()
                ->implode(', ');
        }

        return response()->json([
            'id'      => $classe->id,
            'name'    => $classe->name,
            'level'   => $classe->level,
            'room'    => $classe->room,
            // 'year'    => $classe->academic_year_id ?? date('Y') . '–' . (date('Y') + 1),
            'academic_year' => $classe->academicYear?->name,
            'teacher' => $classe->teacher ? [
                'name'    => $classe->teacher->name,
                'email'   => $classe->teacher->email,
                'phone'   => $classe->teacher->phone,
                'subject' => $teacherSubjects ?: $classe->teacher->subject,
                'avatar'  => $classe->teacher->avatar,
            ] : null,
            'students' => $allStudents,
        ]);
    }
}
