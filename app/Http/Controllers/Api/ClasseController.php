<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Models\Classe;
use App\Models\User;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClasseController extends Controller
{
    public function index()
    {
        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $classes = Classe::where('admin_id', $adminId) // ← VAOVAO
            ->withCount('students')
            ->with(['teacher:id,name,email,subject','academicYear:id,name'])
            ->when($currentYear, fn($q) => $q->where('academic_year_id', $currentYear->id))
            ->orderBy('name')
            ->get();

        return response()->json($classes);
    }

    public function store(Request $request)
    {

        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $check = PlanLimitService::check(AdminContext::id(), 'class_limit');
        if (!$check['allowed']) {
            return response()->json([
                'error'   => 'plan_limit_reached',
                'message' => $check['reason'],
                'upgrade' => $check['upgrade'] ?? false,
            ], 403);
        }

        $validated = $request->validate([
            'name' => [
                'required','string','max:100',
                Rule::unique('classes')->where(fn($q) =>
                    $q->where('academic_year_id', $currentYear?->id)
                      ->where('admin_id', $adminId) // ← VAOVAO
                ),
            ],
            'level'            => 'nullable|string|max:100',
            'room'             => 'nullable|string|max:50',
            'teacher_id'       => 'nullable|exists:users,id',
            'description'      => 'nullable|string',
            'academic_year_id' => 'nullable|exists:academic_years,id',
        ]);

        $validated['academic_year_id'] ??= $currentYear?->id;
        $validated['admin_id']          = $adminId; // ← VAOVAO

        $classe = Classe::create($validated);
        return response()->json([
            'classe'  => $classe->load(['teacher:id,name,email,subject','academicYear:id,name'])->loadCount('students'),
            'message' => 'Classe créée avec succès',
        ], 201);
    }

    public function show($id)
    {
        $classe = Classe::where('admin_id', AdminContext::id()) // ← VAOVAO
            ->withCount('students')
            ->with(['teacher:id,name,email,phone,subject','students:id,name,email,matricule,gender,class_id','academicYear:id,name'])
            ->findOrFail($id);
        return response()->json($classe);
    }

    public function update(Request $request, $id)
    {
        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $classe = Classe::where('admin_id', $adminId)->findOrFail($id); // ← VAOVAO

        $validated = $request->validate([
            'name' => [
                'sometimes','string','max:100',
                Rule::unique('classes')->where(fn($q) =>
                    $q->where('academic_year_id', $currentYear?->id)
                      ->where('admin_id', $adminId) // ← VAOVAO
                )->ignore($id),
            ],
            'level'            => 'nullable|string|max:100',
            'room'             => 'nullable|string|max:50',
            'teacher_id'       => 'nullable|exists:users,id',
            'description'      => 'nullable|string',
            'academic_year_id' => 'nullable|exists:academic_years,id',
        ]);

        $classe->update($validated);
        return response()->json([
            'classe'  => $classe->fresh()->load(['teacher:id,name,email,subject','academicYear:id,name'])->loadCount('students'),
            'message' => 'Classe modifiée avec succès',
        ]);
    }

    public function destroy($id)
    {
        $classe = Classe::where('admin_id', AdminContext::id())->findOrFail($id); // ← VAOVAO

        if ($classe->students()->count() > 0)
            return response()->json(['error' => 'Impossible de supprimer une classe contenant des élèves.'], 422);

        $classe->delete();
        return response()->json(['message' => 'Classe supprimée avec succès']);
    }
}