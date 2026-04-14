<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Models\{AcademicYear, StudentEnrollment, User, Classe, Grade};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AcademicYearController extends Controller
{
    public function index()
    {
        $years = AcademicYear::where('admin_id', AdminContext::id()) // ← VAOVAO
            ->withCount(['students', 'classes', 'grades'])
            ->orderBy('start_date', 'desc')->get();
        return response()->json($years);
    }

    public function store(Request $request)
    {
        $adminId   = AdminContext::id();
        $validated = $request->validate([
            'name'       => [
                'required',
                'string',
                \Illuminate\Validation\Rule::unique('academic_years', 'name')
                    ->where('admin_id', $adminId)
            ], // ← unique par admin
            'start_date' => 'required|date',
            'end_date'   => 'required|date|after:start_date',
        ]);
        $validated['admin_id'] = $adminId; // ← VAOVAO
        $year = AcademicYear::create($validated);
        return response()->json(['year' => $year, 'message' => 'Année créée avec succès'], 201);
    }

    public function show($id)
    {
        $year = AcademicYear::where('admin_id', AdminContext::id()) // ← VAOVAO
            ->withCount(['students', 'classes', 'grades'])->findOrFail($id);
        return response()->json($year);
    }

    public function update(Request $request, $id)
    {
        $adminId = AdminContext::id();
        $year    = AcademicYear::where('admin_id', $adminId)->findOrFail($id); // ← VAOVAO
        $validated = $request->validate([
            'name'       => [
                'sometimes',
                'string',
                \Illuminate\Validation\Rule::unique('academic_years', 'name')
                    ->where('admin_id', $adminId)->ignore($id)
            ],
            'start_date' => 'sometimes|date',
            'end_date'   => 'sometimes|date|after:start_date',
        ]);
        $year->update($validated);
        return response()->json(['year' => $year, 'message' => 'Année modifiée avec succès']);
    }

    public function destroy($id)
    {
        $year = AcademicYear::where('admin_id', AdminContext::id())->findOrFail($id); // ← VAOVAO
        if ($year->is_active)
            return response()->json(['error' => "Impossible de supprimer l'année active"], 422);
        $year->delete();
        return response()->json(['message' => 'Année supprimée avec succès']);
    }

    public function close($id)
    {
        $year = AcademicYear::where('admin_id', AdminContext::id())->findOrFail($id); // ← VAOVAO
        if ($year->is_closed) return response()->json(['error' => 'Année déjà clôturée'], 422);
        $year->update(['is_active' => false, 'is_closed' => true]);
        return response()->json(['year' => $year, 'message' => 'Année clôturée avec succès']);
    }

    public function activate($id)
    {
        $adminId = AdminContext::id();
        $year    = AcademicYear::where('admin_id', $adminId)->findOrFail($id); // ← VAOVAO
        if ($year->is_closed) return response()->json(['error' => "Impossible d'activer une année clôturée"], 422);
        AcademicYear::where('is_active', true)->where('admin_id', $adminId)->update(['is_active' => false]); // ← VAOVAO
        $year->update(['is_active' => true]);
        return response()->json(['year' => $year, 'message' => 'Année activée avec succès']);
    }

    // public function current()
    // {
    //     $adminId = AdminContext::id();
    //     $year = AcademicYear::where('is_active', true)->where('admin_id', $adminId)->first() // ← VAOVAO
    //         ?? AcademicYear::where('admin_id', $adminId)->orderBy('start_date', 'desc')->first();
    //     if (!$year) return response()->json(['error' => 'Aucune année active'], 404);
    //     return response()->json($year);
    // }
    public function current()
    {
        $adminId = AdminContext::id();
        $year = AcademicYear::where('is_active', true)
            ->where('admin_id', $adminId)->first()
            ?? AcademicYear::where('admin_id', $adminId)
            ->orderBy('start_date', 'desc')->first();

        // ← Tsy mamerina 404 — mamerina null
        if (!$year) return response()->json(null); // ← 200 + null
        return response()->json($year);
    }

    public function copyClasses($fromYearId)
    {
        $adminId = AdminContext::id();
        $fromYear = AcademicYear::where('admin_id', $adminId)->findOrFail($fromYearId); // ← VAOVAO
        $toYear   = AcademicYear::where('is_active', true)->where('admin_id', $adminId)->first(); // ← VAOVAO

        if (!$toYear) return response()->json(['error' => 'Aucune année active'], 422);
        if ($fromYear->id === $toYear->id) return response()->json(['error' => 'Source et destination identiques'], 422);

        $oldClasses = Classe::where('academic_year_id', $fromYear->id)->where('admin_id', $adminId)->get(); // ← VAOVAO
        $copied = $skipped = 0;

        foreach ($oldClasses as $old) {
            $exists = Classe::where('academic_year_id', $toYear->id)
                ->where('name', $old->name)->where('admin_id', $adminId)->exists(); // ← VAOVAO
            if (!$exists) {
                Classe::create([
                    'name' => $old->name,
                    'level' => $old->level,
                    'room' => $old->room,
                    'teacher_id' => $old->teacher_id,
                    'description' => $old->description,
                    'academic_year_id' => $toYear->id,
                    'admin_id' => $adminId, // ← VAOVAO
                ]);
                $copied++;
            } else {
                $skipped++;
            }
        }

        return response()->json(['message' => "{$copied} classe(s) copiée(s), {$skipped} déjà existante(s)", 'copied' => $copied, 'skipped' => $skipped, 'from_year' => $fromYear->name, 'to_year' => $toYear->name]);
    }

    // promoteStudents() — tsy ovaina be, ampio admin_id filter amin'ny User queries fotsiny


   


    private function extractBaseLevel(string $className): string
    {
        // 1. Retirer les préfixes établissement
        $prefixes = ['Lycée', 'Collège', 'Primaire', 'École', 'Ecole', 'Classe de'];
        $name = trim($className);
        foreach ($prefixes as $prefix) {
            if (mb_stripos($name, $prefix) === 0) {
                $name = trim(mb_substr($name, mb_strlen($prefix)));
                break;
            }
        }

        // 2. Retirer les suffixes: romains (I, II, III...), lettres (A, B...),
        //    chiffres arabes (1, 2...) — précédés d'un espace/tiret/underscore
        $name = trim(preg_replace(
            '/[\s\-_]+(I{1,3}|IV|VI{0,3}|IX|X|[A-Z]{1,2}|\d+)$/u',
            '',
            $name
        ));

        return $name;
    }

    public function promoteStudents($id)
    {
        $adminId = AdminContext::id();

        $oldYear = AcademicYear::where('admin_id', $adminId)->findOrFail($id);

        if ($oldYear->is_active) {
            return response()->json([
                'error' => "Impossible de promouvoir depuis une année encore active ({$oldYear->name}). Clôturez-la d'abord."
            ], 422);
        }

        $newYear = AcademicYear::where('is_active', true)
            ->where('admin_id', $adminId)
            ->first();

        if (!$newYear) {
            return response()->json([
                'error' => 'Aucune année active trouvée. Créez une nouvelle année scolaire et activez-la avant de promouvoir.'
            ], 422);
        }

        if ($oldYear->id === $newYear->id) {
            return response()->json([
                'error' => "Source et destination identiques ({$oldYear->name}). Créez une nouvelle année."
            ], 422);
        }

        // ── Mapping niveaux (base levels seulement) ───────────────────────────
        $classMap = [
            'CP'        => 'CE1',
            'CE1'       => 'CE2',
            'CE2'       => 'CM1',
            'CM1'       => 'CM2',
            'CM2'       => '6ème',
            '6ème'      => '5ème',
            '5ème'      => '4ème',
            '4ème'      => '3ème',
            '3ème'      => '2nde',
            '2nde'      => '1ère',
            '1ère'      => 'Terminale',
            'Terminale' => 'Diplômé',
        ];

        $students = User::where('role', 'student')
            ->where('admin_id', $adminId)
            ->with('classe:id,name,level')
            ->get();

        if ($students->isEmpty()) {
            return response()->json([
                'error' => "Aucun élève trouvé pour cet établissement.",
            ], 422);
        }

        $promoted    = 0;
        $graduated   = 0;
        $notPromoted = 0;
        $details     = [];

        $passingScore = (float) \App\Models\Setting::get('passing_score', '10', $adminId);

        // ── Pré-charger toutes les classes de la nouvelle année ───────────────
        // Évite N+1 queries dans la boucle
        $newYearClasses = Classe::where('academic_year_id', $newYear->id)
            ->where('admin_id', $adminId)
            ->get();

        DB::beginTransaction();
        try {
            foreach ($students as $student) {
                $currentClass     = $student->classe;
                $currentClassName = $currentClass?->name;

                // ── Moyenne finale ────────────────────────────────────────────
                $finalAvg = Grade::where('student_id', $student->id)
                    ->selectRaw('ROUND(SUM(score * coefficient) / NULLIF(SUM(coefficient), 0), 2) as avg')
                    ->value('avg');

                // ── Extraire le base level du nom de classe actuelle ──────────
                $baseLevel     = $currentClassName ? $this->extractBaseLevel($currentClassName) : null;
                $nextBaseLevel = $baseLevel ? ($classMap[$baseLevel] ?? null) : null;

                // ── Status ────────────────────────────────────────────────────
                if ($nextBaseLevel === 'Diplômé') {
                    $status = 'graduated';
                } elseif ($finalAvg !== null && $finalAvg >= $passingScore) {
                    $status = 'promoted';
                } else {
                    $status = 'repeated';
                }

                // ── Sauvegarder historique ────────────────────────────────────
                StudentEnrollment::updateOrCreate(
                    [
                        'student_id'       => $student->id,
                        'academic_year_id' => $oldYear->id,
                    ],
                    [
                        'class_id'      => $student->class_id,
                        'final_average' => $finalAvg,
                        'status'        => $status,
                    ]
                );

                // ── Diplômé ───────────────────────────────────────────────────
                if ($status === 'graduated') {
                    User::where('id', $student->id)->update([
                        'class_id'         => null,
                        'academic_year_id' => null,
                    ]);
                    $graduated++;
                    $details[] = [
                        'name'   => $student->name,
                        'status' => 'Diplômé 🎓',
                        'from'   => $currentClassName,
                        'badge'  => 'graduated',
                    ];
                    continue;
                }

                // ── Trouver la classe cible dans la nouvelle année ────────────
                // Stratégie: chercher par base level, prendre la première trouvée
                // ou celle qui ressemble le plus au nom actuel (même suffixe)
                $targetClass = null;

                if ($status === 'promoted' && $nextBaseLevel) {
                    $targetClass = $this->findBestMatchingClass(
                        $newYearClasses,
                        $nextBaseLevel,
                        $currentClassName  // pour tenter de matcher le même suffixe
                    );
                } elseif ($status === 'repeated' && $baseLevel) {
                    $targetClass = $this->findBestMatchingClass(
                        $newYearClasses,
                        $baseLevel,
                        $currentClassName
                    );
                }

                // ── Promu ─────────────────────────────────────────────────────
                if ($status === 'promoted' && $targetClass) {
                    User::where('id', $student->id)->update([
                        'class_id'         => $targetClass->id,
                        'academic_year_id' => $newYear->id,
                    ]);
                    $promoted++;
                    $details[] = [
                        'name'   => $student->name,
                        'status' => 'Promu ✅',
                        'from'   => $currentClassName,
                        'to'     => $targetClass->name,
                        'avg'    => $finalAvg,
                        'badge'  => 'promoted',
                    ];

                    // ── Redoublant ────────────────────────────────────────────────
                } elseif ($status === 'repeated') {
                    User::where('id', $student->id)->update([
                        'class_id'         => $targetClass?->id,
                        'academic_year_id' => $newYear->id,
                    ]);
                    $notPromoted++;
                    $details[] = [
                        'name'   => $student->name,
                        'status' => 'Redoublant 🔄',
                        'from'   => $currentClassName,
                        'to'     => $targetClass?->name ?? '—',
                        'avg'    => $finalAvg,
                        'badge'  => 'redouble',
                    ];

                    // ── Promu mais classe introuvable ─────────────────────────────
                } else {
                    User::where('id', $student->id)->update([
                        'academic_year_id' => $newYear->id,
                    ]);
                    $notPromoted++;
                    $details[] = [
                        'name'   => $student->name,
                        'status' => "Classe '{$nextBaseLevel}' introuvable dans {$newYear->name}",
                        'from'   => $currentClassName,
                        'avg'    => $finalAvg,
                        'badge'  => 'warning',
                    ];
                }
            }

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error'   => 'Erreur lors de la promotion',
                'details' => $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'message'      => 'Promotion effectuée avec succès',
            'from_year'    => $oldYear->name,
            'to_year'      => $newYear->name,
            'total'        => $students->count(),
            'promoted'     => $promoted,
            'graduated'    => $graduated,
            'not_promoted' => $notPromoted,
            'details'      => $details,
        ]);
    }

    private function findBestMatchingClass(
        \Illuminate\Support\Collection $classes,
        string $targetBase,
        ?string $sourceClass = null
    ): ?\App\Models\Classe {

        $candidates = $classes->filter(function ($class) use ($targetBase) {
            return $this->extractBaseLevel($class->name) === $targetBase;
        });

        if ($candidates->isEmpty()) {
            return null;
        }

        if ($candidates->count() === 1) {
            return $candidates->first();
        }

        if ($sourceClass) {
            $sourceSuffix = $this->extractSuffix($sourceClass);

            if ($sourceSuffix) {
                $matched = $candidates->first(function ($class) use ($sourceSuffix) {
                    return $this->extractSuffix($class->name) === $sourceSuffix;
                });

                if ($matched) {
                    return $matched;
                }
            }
        }

        return $candidates->first();
    }

    private function extractSuffix(string $className): ?string
    {
        if (preg_match('/[\s\-_]+(I{1,3}|IV|VI{0,3}|IX|X|[A-Z]{1,2}|\d+)$/u', $className, $matches)) {
            return trim($matches[1]);
        }
        return null;
    }
}
