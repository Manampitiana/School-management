<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Helpers\UserHelper;
use App\Models\AcademicYear;
use App\Models\Classe;
use App\Models\Setting;
use App\Models\StudentEnrollment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TeacherController extends Controller
{
    public function index()
    {
        $teachers = User::where('role', 'teacher')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->orderBy('name')
            ->get();
        return response()->json($teachers);
    }



    // public function store(Request $request)
    // {
    //     $validated = $request->validate([
    //         'name'     => 'required|string|max:255',
    //         'email'    => 'required|email|unique:users,email',
    //         'phone'    => 'nullable|string|max:20',
    //         'address'  => 'nullable|string',
    //         'password' => 'nullable|string|min:6',
    //     ]);

    //     $password = $validated['password'] ?? Str::random(10);

    //     $teacher = User::create([
    //         ...$validated,
    //         'password' => bcrypt($password),
    //         'role'     => 'teacher',
    //         'admin_id' => AdminContext::id(), // ← VAOVAO
    //     ]);

    //     return response()->json([
    //         'teacher'        => $teacher,
    //         'plain_password' => $password,
    //         'message'        => 'Enseignant ajouté avec succès',
    //     ], 201);
    // }



    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'password' => 'nullable|string|min:6',
        ]);

        $password = $validated['password'] ?? Str::random(10);

        $teacher = User::create([
            ...$validated,
            'password' => bcrypt($password),
            'role'     => 'teacher',
            'admin_id' => AdminContext::id(),
        ]);

        // ── Mandefa welcome email ─────────────────────────────────────────
        $schoolName = Setting::get('school_name', 'Notre École', AdminContext::id());
        UserHelper::sendWelcomeEmail($teacher, $password, $schoolName);

        return response()->json([
            'teacher'        => $teacher,
            'plain_password' => $password,
            'message'        => 'Enseignant ajouté avec succès',
        ], 201);
    }
    public function show(string $id)
    {
        $teacher = User::where('role', 'teacher')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);
        return response()->json($teacher);
    }

    public function update(Request $request, string $id)
    {
        $teacher = User::where('role', 'teacher')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        $validated = $request->validate([
            'name'     => 'sometimes|string|max:255',
            'email'    => 'sometimes|email|unique:users,email,' . $id,
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'password' => 'nullable|string|min:6',
        ]);

        if (!empty($validated['password']))
            $validated['password'] = bcrypt($validated['password']);
        else
            unset($validated['password']);

        $teacher->update($validated);
        return response()->json(['teacher' => $teacher->fresh(), 'message' => 'Enseignant modifié avec succès']);
    }

    public function destroy(string $id)
    {
        $teacher = User::where('role', 'teacher')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        Classe::where('teacher_id', $id)->update(['teacher_id' => null]);
        $teacher->delete();
        return response()->json(['message' => 'Enseignant supprimé avec succès']);
    }

    public function classes($id)
    {
        // ← AMPIO admin_id filter
        $activeYear = currentAcademicYear(); // ← mampiasa ny helper filtered per admin

        $classes = Classe::where('teacher_id', $id)
            ->where('admin_id', AdminContext::id())
            ->when($activeYear, fn($q) => $q->where('academic_year_id', $activeYear->id))
            ->withCount('students')
            ->get(['id', 'name', 'level', 'room', 'academic_year_id']);

        return response()->json(['classes' => $classes]);
    }

    public function myStudents(string $teacherId)
    {
        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $schedulesQuery = \App\Models\Schedule::where('teacher_id', $teacherId);
        if ($currentYear) $schedulesQuery->where('academic_year_id', $currentYear->id);
        $classIds = $schedulesQuery->distinct()->pluck('class_id');

        if ($classIds->isEmpty()) return response()->json([]);

        $students = User::where('role', 'student')
            ->where('admin_id', $adminId) // ← VAOVAO
            ->whereIn('class_id', $classIds)
            ->with('classe:id,name')
            ->select('id', 'name', 'matricule', 'gender', 'avatar', 'class_id')
            ->orderBy('name')
            ->when($currentYear, fn($q) => $q->where('academic_year_id', $currentYear->id))
            ->get()
            ->map(function ($s) use ($currentYear) {
                $enrollment = StudentEnrollment::where('student_id', $s->id)->latest('academic_year_id')->first();
                $badge = match ($enrollment?->status) {
                    'repeated' => 'redouble',
                    'promoted' => 'promoted',
                    'graduated' => 'graduated',
                    default => null
                };
                $grades = \App\Models\Grade::where('student_id', $s->id)
                    ->when($currentYear, fn($q) => $q->where('academic_year_id', $currentYear->id))
                    ->get();
                $avg = null;
                if ($grades->count() > 0) {
                    $totalCoef = $grades->sum(fn($g) => $g->coefficient);
                    $avg = $totalCoef ? round($grades->sum(fn($g) => $g->score * $g->coefficient) / $totalCoef, 2) : null;
                }
                return [
                    'id' => $s->id,
                    'name' => $s->name,
                    'matricule' => $s->matricule,
                    'gender' => $s->gender,
                    'avatar' => $s->avatar,
                    'class_id' => $s->class_id,
                    'class_name' => $s->classe?->name,
                    'average' => $avg,
                    'badge' => $badge
                ];
            });

        return response()->json($students);
    }
}
