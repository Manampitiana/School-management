<?php
// ── app/Http/Controllers/Api/BulletinController.php ──────────────────────────

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\User;
use App\Models\Classe;
use App\Models\Setting;
use App\Models\AcademicYear;
use App\Models\BulletinSignature;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;

class BulletinController extends Controller
{
    // ── Helper: plan check ────────────────────────────────────────────────────
    private function checkBulletin(): ?object
    {
        $check = PlanLimitService::check(AdminContext::id(), 'pdf_bulletin');
        if (!$check['allowed']) {
            return response()->json([
                'error'   => 'feature_locked',
                'message' => $check['reason'],
                'upgrade' => true,
            ], 403);
        }
        return null;
    }

    private function getAppreciation(float $avg, float $passing = 10, float $max = 20): string
    {
        $pct = ($avg / $max) * 100;
        if ($pct >= 90) return 'Excellent';
        if ($pct >= 80) return 'Très bien';
        if ($pct >= 70) return 'Bien';
        if ($pct >= 60) return 'Assez bien';
        if ($avg >= $passing) return 'Passable';
        return 'Insuffisant';
    }

    private function getSchoolSettings(): array
    {
        $adminId = AdminContext::id();
        return [
            'school_name'    => Setting::get('school_name',    'Établissement Scolaire', $adminId),
            'school_address' => Setting::get('school_address', '',                       $adminId),
            'school_phone'   => Setting::get('school_phone',   '',                       $adminId),
            'school_logo'    => Setting::get('school_logo',    '',                       $adminId),
            'school_motto'   => Setting::get('school_motto',   '',                       $adminId),
            'passing_score'  => Setting::get('passing_score',  '10',                     $adminId),
            'grading_max'    => Setting::get('grading_max',    '20',                     $adminId),
        ];
    }

    private function buildBulletin(int $studentId, string $term, float $passing, float $defaultMax): array
    {
        $currentYear = AcademicYear::where('is_active', true)
            ->where('admin_id', AdminContext::id())
            ->first()
            ?? AcademicYear::where('admin_id', AdminContext::id())
               ->orderBy('start_date', 'desc')->first();

        $student = User::with(['classe:id,name,level,academic_year_id', 'parent:id,name'])
            ->select('id', 'name', 'matricule', 'avatar', 'gender', 'birth_date', 'class_id')
            ->findOrFail($studentId);

        if (!$currentYear) {
            return ['student' => $student, 'term' => $term, 'subjects' => [],
                    'general_avg' => null, 'rank' => null, 'class_size' => null,
                    'appreciation' => null, 'has_grades' => false, 'signature' => null];
        }

        $grades = Grade::where('student_id', $studentId)
            ->where('term', $term)
            ->where('academic_year_id', $currentYear->id)
            ->get();

        if ($grades->isEmpty()) {
            return ['student' => $student, 'term' => $term, 'subjects' => [],
                    'general_avg' => null, 'rank' => null, 'class_size' => null,
                    'appreciation' => null, 'has_grades' => false, 'signature' => null];
        }

        $bySubject = $grades->groupBy('subject')->map(function ($sg) use ($passing, $defaultMax) {
            $tw = 0; $tc = 0;
            foreach ($sg as $g) {
                $tw += ($g->score / $g->max_score) * $defaultMax * $g->coefficient;
                $tc += $g->coefficient;
            }
            $avg = $tc > 0 ? round($tw / $tc, 2) : 0;
            return [
                'subject'      => $sg->first()->subject,
                'avg'          => $avg,
                'max'          => $defaultMax,
                'coefficient'  => $sg->sum('coefficient'),
                'grades_count' => $sg->count(),
                'appreciation' => $this->getAppreciation($avg, $passing, $defaultMax),
                'evaluations'  => $sg->map(fn($g) => [
                    'id' => $g->id, 'title' => $g->title, 'type' => $g->type,
                    'score' => $g->score, 'max_score' => $g->max_score,
                    'coefficient' => $g->coefficient, 'date' => $g->date,
                    'comment' => $g->comment,
                ])->values(),
            ];
        })->values()->sortBy('subject')->values();

        $tw = 0; $tc = 0;
        foreach ($bySubject as $s) { $tw += $s['avg'] * $s['coefficient']; $tc += $s['coefficient']; }
        $generalAvg = $tc > 0 ? round($tw / $tc, 2) : null;

        $rank = null; $classSize = null;
        if ($student->class_id && $generalAvg !== null) {
            $classStudentIds = User::where('class_id', $student->class_id)->where('role', 'student')->pluck('id');
            $classSize = $classStudentIds->count();
            $classAvgs = [];
            foreach ($classStudentIds as $sid) {
                $sGrades = Grade::where('student_id', $sid)->where('term', $term)->where('academic_year_id', $currentYear->id)->get();
                if ($sGrades->isEmpty()) continue;
                $stw = 0; $stc = 0;
                foreach ($sGrades->groupBy('subject') as $sg) {
                    $sgtw = 0; $sgtc = 0;
                    foreach ($sg as $g) { $sgtw += ($g->score/$g->max_score)*$defaultMax*$g->coefficient; $sgtc += $g->coefficient; }
                    $sAvg = $sgtc > 0 ? $sgtw/$sgtc : 0;
                    $stw += $sAvg * $sg->sum('coefficient'); $stc += $sg->sum('coefficient');
                }
                if ($stc > 0) $classAvgs[$sid] = round($stw/$stc, 2);
            }
            arsort($classAvgs);
            $rank = (int) array_search($studentId, array_keys($classAvgs)) + 1;
        }

        $signature = BulletinSignature::where('student_id', $studentId)
            ->where('academic_year_id', $currentYear->id)
            ->where('term', $term)
            ->with('validator:id,name')
            ->first();

        return [
            'student'       => $student,
            'term'          => $term,
            'academic_year' => $currentYear->name,
            'subjects'      => $bySubject,
            'general_avg'   => $generalAvg,
            'rank'          => $rank,
            'class_size'    => $classSize,
            'appreciation'  => $generalAvg !== null ? $this->getAppreciation($generalAvg, $passing, $defaultMax) : null,
            'has_grades'    => true,
            'signature'     => $signature ? [
                'hash'         => $signature->signature_hash,
                'is_validated' => $signature->is_validated,
                'validated_by' => $signature->validator?->name,
                'validated_at' => $signature->validated_at?->format('d/m/Y H:i'),
                'verify_url'   => url("/api/verify-bulletin/{$signature->signature_hash}"),
            ] : null,
        ];
    }

    // ── GET /bulletin/{studentId}/{term} ──────────────────────────────────────
    public function show(Request $request, int $studentId, string $term)
    {
        $this->authorizeAccess($request->user(), $studentId);

        // ← check plan raha admin ihany (student/parent afaka mijery bulletin)
        if ($request->user()->role === 'admin') {
            if ($r = $this->checkBulletin()) return $r;
        }

        $schoolSettings = $this->getSchoolSettings();
        $passing        = (float) ($schoolSettings['passing_score'] ?? 10);
        $defaultMax     = (float) ($schoolSettings['grading_max']   ?? 20);

        $bulletin = $this->buildBulletin($studentId, $term, $passing, $defaultMax);

        if ($bulletin['student']->class_id) {
            $bulletin['class_avg'] = $this->getClassAvg($bulletin['student']->class_id, $term, $defaultMax);
        }

        $bulletin['settings'] = $schoolSettings;

        return response()->json($bulletin);
    }

    // ── POST /bulletin/{studentId}/{term}/sign ────────────────────────────────
    public function sign(Request $request, int $studentId, string $term)
    {
        if ($request->user()->role !== 'admin') abort(403);

        if ($r = $this->checkBulletin()) return $r;

        $schoolSettings = $this->getSchoolSettings();
        $passing        = (float) ($schoolSettings['passing_score'] ?? 10);
        $defaultMax     = (float) ($schoolSettings['grading_max']   ?? 20);

        $bulletin = $this->buildBulletin($studentId, $term, $passing, $defaultMax);

        if (!$bulletin['has_grades']) {
            return response()->json(['error' => 'Aucune note pour ce trimestre'], 422);
        }

        $currentYear = AcademicYear::where('is_active', true)
            ->where('admin_id', AdminContext::id())
            ->first();

        $hash = BulletinSignature::generateHash(
            $studentId, $currentYear->id, $term,
            $bulletin['general_avg'], $bulletin['rank']
        );

        $signature = BulletinSignature::updateOrCreate(
            ['student_id' => $studentId, 'academic_year_id' => $currentYear->id, 'term' => $term],
            [
                'signature_hash' => $hash,
                'general_avg'    => $bulletin['general_avg'],
                'rank'           => $bulletin['rank'],
                'appreciation'   => $bulletin['appreciation'],
                'is_validated'   => true,
                'validated_by'   => $request->user()->id,
                'validated_at'   => now(),
            ]
        );

        return response()->json([
            'message'    => 'Bulletin signé et validé',
            'hash'       => $hash,
            'verify_url' => url("/verify-bulletin/{$hash}"),
            'signature'  => [
                'hash'         => $hash,
                'is_validated' => true,
                'validated_by' => $request->user()->name,
                'validated_at' => now()->format('d/m/Y H:i'),
                'verify_url'   => url("/verify-bulletin/{$hash}"),
            ],
        ]);
    }

    // ── GET /verify-bulletin/{hash} — PUBLIC, tsy mila check ─────────────────
    public function verify(string $hash)
    {
        $signature = BulletinSignature::verify($hash);
        if (!$signature) {
            return response()->json(['valid' => false, 'message' => 'Signature invalide ou introuvable'], 404);
        }
        return response()->json([
            'valid'         => true,
            'student'       => $signature->student->name,
            'matricule'     => $signature->student->matricule,
            'academic_year' => $signature->academicYear->name,
            'term'          => $signature->term,
            'general_avg'   => $signature->general_avg,
            'rank'          => $signature->rank,
            'appreciation'  => $signature->appreciation,
            'is_validated'  => $signature->is_validated,
            'validated_by'  => $signature->validator?->name,
            'validated_at'  => $signature->validated_at?->format('d/m/Y H:i'),
            'message'       => 'Bulletin authentique ✓',
        ]);
    }

    // ── GET /bulletins ────────────────────────────────────────────────────────
    public function index(Request $request)
    {
        $user = $request->user();

        // ← check plan raha admin ihany
        if ($user->role === 'admin') {
            if ($r = $this->checkBulletin()) return $r;
        }

        $term           = $request->term ?? 'T1';
        $schoolSettings = $this->getSchoolSettings();
        $passing        = (float) ($schoolSettings['passing_score'] ?? 10);
        $defaultMax     = (float) ($schoolSettings['grading_max']   ?? 20);

        $query = User::where('role', 'student')
            ->where('admin_id', AdminContext::id());

        if ($user->role === 'teacher') {
            $classIds = Classe::where('teacher_id', $user->id)->pluck('id');
            if ($classIds->isEmpty()) {
                $classIds = Grade::where('teacher_id', $user->id)->distinct()->pluck('class_id');
            }
            if ($classIds->isEmpty()) {
                $query->whereIn('id', Grade::where('teacher_id', $user->id)->distinct()->pluck('student_id'));
            } else {
                $query->whereIn('class_id', $classIds);
            }
        }

        if ($user->role === 'admin' && $request->class_id) {
            $query->where('class_id', $request->class_id);
        }

        $currentYear = AcademicYear::where('is_active', true)
            ->where('admin_id', AdminContext::id())
            ->first();

        if (!$currentYear) {
            return response()->json(['term' => $term, 'count' => 0, 'students' => []]);
        }

        $studentsWithGrades = Grade::where('term', $term)
            ->where('academic_year_id', $currentYear->id)
            ->distinct()->pluck('student_id');

        $query->whereIn('id', $studentsWithGrades);
        $students = $query->with('classe:id,name')->get();

        $signatures = BulletinSignature::where('term', $term)
            ->where('academic_year_id', $currentYear->id)
            ->whereIn('student_id', $students->pluck('id'))
            ->get()->keyBy('student_id');

        $result = $students->map(function ($s) use ($term, $passing, $defaultMax, $signatures) {
            $b   = $this->buildBulletin($s->id, $term, $passing, $defaultMax);
            $sig = $signatures->get($s->id);
            return [
                'student_id'     => $s->id,
                'name'           => $s->name,
                'matricule'      => $s->matricule,
                'avatar'         => $s->avatar,
                'class_id'       => $s->class_id,
                'class_name'     => $s->classe?->name,
                'general_avg'    => $b['general_avg'],
                'rank'           => $b['rank'],
                'class_size'     => $b['class_size'],
                'appreciation'   => $b['appreciation'],
                'subjects_count' => count($b['subjects']),
                'has_grades'     => $b['has_grades'],
                'is_signed'      => $sig?->is_validated ?? false,
                'signature_hash' => $sig?->signature_hash,
            ];
        })->sortByDesc('general_avg')->values();

        return response()->json(['term' => $term, 'count' => $result->count(), 'students' => $result]);
    }

    private function getClassAvg(int $classId, string $term, float $defaultMax): ?float
    {
        $currentYear = AcademicYear::where('is_active', true)
            ->where('admin_id', AdminContext::id())
            ->first();
        if (!$currentYear) return null;
        $studentIds = User::where('class_id', $classId)->where('role', 'student')->pluck('id');
        $avgs = [];
        foreach ($studentIds as $sid) {
            $grades = Grade::where('student_id', $sid)->where('term', $term)->where('academic_year_id', $currentYear->id)->get();
            if ($grades->isEmpty()) continue;
            $tw = 0; $tc = 0;
            foreach ($grades->groupBy('subject') as $sg) {
                $stw = 0; $stc = 0;
                foreach ($sg as $g) { $stw += ($g->score/$g->max_score)*$defaultMax*$g->coefficient; $stc += $g->coefficient; }
                $sAvg = $stc > 0 ? $stw/$stc : 0;
                $tw += $sAvg * $sg->sum('coefficient'); $tc += $sg->sum('coefficient');
            }
            if ($tc > 0) $avgs[] = round($tw/$tc, 2);
        }
        return count($avgs) > 0 ? round(array_sum($avgs)/count($avgs), 2) : null;
    }

    private function authorizeAccess(User $user, int $studentId): void
    {
        if ($user->role === 'admin') return;
        if ($user->role === 'student' && $user->id === $studentId) return;
        if ($user->role === 'parent') {
            if (User::where('id', $studentId)->where('parent_id', $user->id)->exists()) return;
        }
        if ($user->role === 'teacher') {
            $student  = User::find($studentId);
            $classIds = Classe::where('teacher_id', $user->id)->pluck('id');
            if ($student && $classIds->contains($student->class_id)) return;
            if (Grade::where('student_id', $studentId)->where('teacher_id', $user->id)->exists()) return;
        }
        abort(403, 'Accès non autorisé');
    }
}