<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Helpers\UserHelper;
use App\Models\Setting;
use App\Models\StudentEnrollment;
use App\Models\User;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $query = User::where('role', 'student')
            ->where('admin_id', $adminId) // ← VAOVAO
            ->with(['classe:id,name', 'parent:id,name,phone'])
            ->orderBy('name');

        if ($request->filled('class_id'))
            $query->where('class_id', $request->class_id);

        if ($request->filled('academic_year_id'))
            $query->where('academic_year_id', $request->academic_year_id);
        elseif ($currentYear && !$request->filled('class_id'))
            $query->where('academic_year_id', $currentYear->id);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(
                fn($q) =>
                $q->where('name',      'like', "%{$s}%")
                    ->orWhere('matricule', 'like', "%{$s}%")
                    ->orWhere('email',   'like', "%{$s}%")
            );
        }

        if ($request->filled('parent_id'))
            $query->where('parent_id', $request->parent_id);

        $students = $request->filled('per_page')
            ? $query->paginate($request->per_page)
            : $query->get();

        $mapped = ($students instanceof \Illuminate\Pagination\LengthAwarePaginator)
            ? $students->through(fn($s) => $this->addBadge($s))
            : $students->map(fn($s)     => $this->addBadge($s));

        return response()->json($mapped);
    }

    private function addBadge(User $student): User
    {
        $student->class_name = $student->classe?->name;
        $enrollment = StudentEnrollment::where('student_id', $student->id)
            ->latest('academic_year_id')->first();
        $student->badge = match ($enrollment?->status) {
            'repeated'  => 'redouble',
            'promoted'  => 'promoted',
            'graduated' => 'graduated',
            default     => null,
        };
        return $student;
    }

    // public function store(Request $request)
    // {

    //     // ── Plan limit check ──────────────────────────────────────────────
    //     $check = PlanLimitService::check(AdminContext::id(), 'student_limit');
    //     if (!$check['allowed']) {
    //         return response()->json([
    //             'error'   => 'plan_limit_reached',
    //             'message' => $check['reason'],
    //             'upgrade' => $check['upgrade'] ?? false,
    //             'current' => $check['current'] ?? null,
    //             'max'     => $check['max'] ?? null,
    //         ], 403);
    //     }

    //     $validated = $request->validate([
    //         'name'       => 'required|string|max:255',
    //         'email'      => 'required|email|unique:users,email',
    //         'password'   => 'nullable|string|min:6',
    //         'phone'      => 'nullable|string|max:20',
    //         'address'    => 'nullable|string',
    //         'birth_date' => 'nullable|date',
    //         'class_id'   => 'nullable|exists:classes,id',
    //         'parent_id'  => 'nullable|exists:users,id',
    //     ]);

    //     $year          = date('Y');
    //     $lastMatricule = User::where('role', 'student')
    //         ->whereYear('created_at', $year)
    //         ->whereNotNull('matricule')
    //         ->orderBy('id', 'desc')
    //         ->value('matricule');

    //     $number = 1;
    //     if ($lastMatricule && preg_match('/STU'.$year.'(\d+)/', $lastMatricule, $m))
    //         $number = intval($m[1]) + 1;

    //     $matricule = 'STU'.$year.str_pad($number, 4, '0', STR_PAD_LEFT);
    //     $password  = !empty($validated['password']) ? $validated['password'] : $matricule;

    //     $student = User::create([
    //         ...$validated,
    //         'password'         => bcrypt($password),
    //         'role'             => 'student',
    //         'matricule'        => $matricule,
    //         'academic_year_id' => currentAcademicYear()?->id,
    //         'admin_id'         => AdminContext::id(), // ← VAOVAO
    //     ]);

    //     return response()->json([
    //         'student'        => $student->load(['classe', 'parent']),
    //         'plain_password' => $password,
    //         'message'        => 'Élève ajouté avec succès',
    //     ], 201);
    // }


    public function store(Request $request)
    {
        $check = PlanLimitService::check(AdminContext::id(), 'student_limit');
        if (!$check['allowed']) {
            return response()->json([
                'error'   => 'plan_limit_reached',
                'message' => $check['reason'],
                'upgrade' => $check['upgrade'] ?? false,
                'current' => $check['current'] ?? null,
                'max'     => $check['max'] ?? null,
            ], 403);
        }

        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'required|email|unique:users,email',
            'password'   => 'nullable|string|min:6',
            'phone'      => 'nullable|string|max:20',
            'address'    => 'nullable|string',
            'birth_date' => 'nullable|date',
            'class_id'   => 'nullable|exists:classes,id',
            'parent_id'  => 'nullable|exists:users,id',
        ]);

        $year          = date('Y');
        $lastMatricule = User::where('role', 'student')
            ->whereYear('created_at', $year)
            ->whereNotNull('matricule')
            ->orderBy('id', 'desc')
            ->value('matricule');

        $number = 1;
        if ($lastMatricule && preg_match('/STU' . $year . '(\d+)/', $lastMatricule, $m))
            $number = intval($m[1]) + 1;

        $matricule = 'STU' . $year . str_pad($number, 4, '0', STR_PAD_LEFT);
        $password  = !empty($validated['password']) ? $validated['password'] : $matricule;

        $student = User::create([
            ...$validated,
            'password'         => bcrypt($password),
            'role'             => 'student',
            'matricule'        => $matricule,
            'academic_year_id' => currentAcademicYear()?->id,
            'admin_id'         => AdminContext::id(),
        ]);

        // ── Mandefa welcome email ─────────────────────────────────────────
        $schoolName = Setting::get('school_name', 'Notre École', AdminContext::id());
        UserHelper::sendWelcomeEmail($student, $password, $schoolName);

        return response()->json([
            'student'        => $student->load(['classe', 'parent']),
            'plain_password' => $password,
            'message'        => 'Élève ajouté avec succès',
        ], 201);
    }
    public function show($id)
    {
        $student = User::where('role', 'student')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->with(['classe', 'parent'])
            ->findOrFail($id);
        return response()->json($student);
    }

    public function update(Request $request, $id)
    {
        $student = User::where('role', 'student')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        $validated = $request->validate([
            'name'       => 'sometimes|string|max:255',
            'email'      => 'sometimes|email|unique:users,email,' . $id,
            'phone'      => 'nullable|string|max:20',
            'address'    => 'nullable|string',
            'birth_date' => 'nullable|date',
            'class_id'   => 'nullable|exists:classes,id',
            'parent_id'  => 'nullable|exists:users,id',
            'password'   => 'nullable|string|min:6',
        ]);

        if (!empty($validated['password']))
            $validated['password'] = bcrypt($validated['password']);
        else
            unset($validated['password']);

        $student->update($validated);
        return response()->json([
            'student' => $student->fresh()->load(['classe', 'parent']),
            'message' => 'Élève modifié avec succès',
        ]);
    }

    public function destroy($id)
    {
        $student = User::where('role', 'student')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        if ($student->avatar && Storage::disk('public')->exists($student->avatar))
            Storage::disk('public')->delete($student->avatar);

        $student->delete();
        return response()->json(['message' => 'Élève supprimé avec succès']);
    }
}
