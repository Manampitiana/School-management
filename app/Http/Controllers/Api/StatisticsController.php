<?php
// ── app/Http/Controllers/Api/StatisticsController.php ────────────────────────
// Fiovana: fafana ny date filter amin'ny absences — ampiasao whereYear fotsiny

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Models\{User, Grade, Absence, AcademicYear, Classe, Payment, FeeInstallment};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatisticsController extends Controller
{
    private function adminId(): int { return AdminContext::id(); }

    private function activeYear(): ?AcademicYear
    {
        return AcademicYear::where('is_active', true)
            ->where('admin_id', $this->adminId())
            ->first();
    }

    // ── GET /statistics/overview ──────────────────────────────────────────────
    public function overview(Request $request)
    {
        $adminId = $this->adminId();
        $year    = $this->activeYear();

        if (!$year) return response()->json(['error' => 'Aucune année active'], 404);

        // ── Taux de réussite par trimestre ────────────────────────────────────
        $terms = ['T1', 'T2', 'T3'];
        $successRates = [];
        foreach ($terms as $term) {
            $grades = Grade::where('admin_id', $adminId)
                ->where('academic_year_id', $year->id)
                ->where('term', $term)
                ->selectRaw('student_id, ROUND(SUM(score*coefficient)/NULLIF(SUM(coefficient),0),2) as avg')
                ->groupBy('student_id')
                ->get();

            $total   = $grades->count();
            $passing = $grades->filter(fn($g) => $g->avg >= 10)->count();

            $successRates[] = [
                'term'         => $term,
                'total'        => $total,
                'passing'      => $passing,
                'failing'      => $total - $passing,
                'success_rate' => $total > 0 ? round(($passing / $total) * 100, 1) : 0,
            ];
        }

        // ── Absences par mois — tsy misy date range filter ────────────────────
        // ← FOVANA ny ->where('date', '>=', $year->start_date) satria tsy misy academic_year_id
        $absenceByMonth = Absence::where('admin_id', $adminId)
            ->whereYear('date', now()->year) // ← taona courant fotsiny
            ->selectRaw("DATE_FORMAT(date,'%Y-%m') as month, COUNT(*) as total, SUM(justified=1) as justified")
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn($r) => [
                'month'       => $r->month,
                'total'       => (int) $r->total,
                'justified'   => (int) $r->justified,
                'unjustified' => (int) $r->total - (int) $r->justified,
            ]);

        // ── Effectifs par classe ──────────────────────────────────────────────
        $studentsByClass = Classe::where('admin_id', $adminId)
            ->where('academic_year_id', $year->id)
            ->withCount(['students as student_count' => fn($q) =>
                $q->where('academic_year_id', $year->id)
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'level'])
            ->map(fn($c) => [
                'class' => $c->name,
                'level' => $c->level,
                'count' => $c->student_count,
            ]);

        // ── Finance par mois ──────────────────────────────────────────────────
        $financeByMonth = Payment::where('admin_id', $adminId)
            ->where('academic_year_id', $year->id)
            ->where('status', 'paid')
            ->selectRaw("DATE_FORMAT(paid_at,'%Y-%m') as month, SUM(amount) as total, COUNT(*) as count")
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn($r) => [
                'month' => $r->month,
                'total' => (float) $r->total,
                'count' => (int) $r->count,
            ]);

        $totalExpected = FeeInstallment::where('admin_id', $adminId)
            ->whereHas('fee', fn($q) => $q->where('academic_year_id', $year->id))
            ->sum('amount');

        $totalPaid = Payment::where('admin_id', $adminId)
            ->where('academic_year_id', $year->id)
            ->where('status', 'paid')
            ->sum('amount');

        return response()->json([
            'academic_year'     => $year,
            'success_rates'     => $successRates,
            'absence_by_month'  => $absenceByMonth,
            'students_by_class' => $studentsByClass,
            'finance_by_month'  => $financeByMonth,
            'finance_summary'   => [
                'total_expected'  => (float) $totalExpected,
                'total_paid'      => (float) $totalPaid,
                'total_pending'   => (float) ($totalExpected - $totalPaid),
                'collection_rate' => $totalExpected > 0 ? round(($totalPaid / $totalExpected) * 100, 1) : 0,
            ],
        ]);
    }

    // ── GET /statistics/grades ────────────────────────────────────────────────
    public function grades(Request $request)
    {
        $adminId = $this->adminId();
        $year    = $this->activeYear();
        $term    = $request->term ?? 'all';

        $query = Grade::where('admin_id', $adminId)
            ->when($year, fn($q) => $q->where('academic_year_id', $year->id))
            ->when($term !== 'all', fn($q) => $q->where('term', $term));

        $byClass = (clone $query)
            ->selectRaw('class_id, ROUND(SUM(score*coefficient)/NULLIF(SUM(coefficient),0),2) as avg, COUNT(DISTINCT student_id) as students, COUNT(*) as grades_count')
            ->groupBy('class_id')
            ->with('classe:id,name,level')
            ->get()
            ->map(fn($g) => [
                'class_id'     => $g->class_id,
                'class_name'   => $g->classe?->name ?? '—',
                'level'        => $g->classe?->level ?? '—',
                'avg'          => (float) $g->avg,
                'students'     => (int) $g->students,
                'grades_count' => (int) $g->grades_count,
                'appreciation' => $this->appreciation($g->avg),
            ]);

        $bySubject = (clone $query)
            ->selectRaw('subject, ROUND(SUM(score*coefficient)/NULLIF(SUM(coefficient),0),2) as avg, COUNT(DISTINCT student_id) as students, COUNT(*) as grades_count')
            ->groupBy('subject')
            ->orderByDesc('avg')
            ->get()
            ->map(fn($g) => [
                'subject'      => $g->subject,
                'avg'          => (float) $g->avg,
                'students'     => (int) $g->students,
                'grades_count' => (int) $g->grades_count,
                'appreciation' => $this->appreciation($g->avg),
            ]);

        $distribution = (clone $query)
            ->selectRaw('student_id, ROUND(SUM(score*coefficient)/NULLIF(SUM(coefficient),0),2) as avg')
            ->groupBy('student_id')
            ->get()
            ->groupBy(fn($g) => match(true) {
                $g->avg >= 16 => '16-20',
                $g->avg >= 14 => '14-16',
                $g->avg >= 12 => '12-14',
                $g->avg >= 10 => '10-12',
                $g->avg >= 8  => '8-10',
                default       => '0-8',
            })
            ->map(fn($g) => $g->count());

        $top = (clone $query)
            ->selectRaw('student_id, ROUND(SUM(score*coefficient)/NULLIF(SUM(coefficient),0),2) as avg')
            ->groupBy('student_id')
            ->orderByDesc('avg')
            ->limit(10)
            ->with('student:id,name,matricule,class_id,avatar')
            ->get()
            ->map(fn($g) => [
                'student_id'  => $g->student_id,
                'name'        => $g->student?->name,
                'matricule'   => $g->student?->matricule,
                'avatar'      => $g->student?->avatar,
                'class_id'    => $g->student?->class_id,
                'avg'         => (float) $g->avg,
                'appreciation'=> $this->appreciation($g->avg),
            ]);

        return response()->json([
            'term'         => $term,
            'by_class'     => $byClass,
            'by_subject'   => $bySubject,
            'distribution' => $distribution,
            'top_students' => $top,
        ]);
    }

    // ── GET /statistics/absences ──────────────────────────────────────────────
    public function absences(Request $request)
    {
        $adminId = $this->adminId();

        // ← FAFANA ny date range filter — whereYear fotsiny
        $baseQuery = fn() => Absence::where('admin_id', $adminId)
            ->whereYear('date', now()->year);

        // ── Par classe ────────────────────────────────────────────────────────
        $byClass = $baseQuery()
            ->selectRaw('class_id, COUNT(*) as total, SUM(justified=1) as justified, SUM(justified=0) as unjustified')
            ->groupBy('class_id')
            ->with('classe:id,name')
            ->get()
            ->map(fn($a) => [
                'class_id'    => $a->class_id,
                'class_name'  => $a->classe?->name ?? '—',
                'total'       => (int) $a->total,
                'justified'   => (int) $a->justified,
                'unjustified' => (int) $a->unjustified,
                'rate'        => round((int) $a->unjustified / max(1, (int) $a->total) * 100, 1),
            ]);

        // ── Élèves les plus absents ───────────────────────────────────────────
        $mostAbsent = $baseQuery()
            ->selectRaw('student_id, COUNT(*) as total, SUM(justified=0) as unjustified')
            ->groupBy('student_id')
            ->orderByDesc('total')
            ->limit(10)
            ->with('student:id,name,matricule,class_id')
            ->get()
            ->map(fn($a) => [
                'student_id'  => $a->student_id,
                'name'        => $a->student?->name,
                'matricule'   => $a->student?->matricule,
                'class_id'    => $a->student?->class_id,
                'total'       => (int) $a->total,
                'unjustified' => (int) $a->unjustified,
            ]);

        // ── Par jour de la semaine ────────────────────────────────────────────
        $byDay = $baseQuery()
            ->selectRaw("DAYNAME(date) as day_name, DAYOFWEEK(date) as day_num, COUNT(*) as total")
            ->groupBy('day_name', 'day_num')
            ->orderBy('day_num')
            ->get()
            ->map(fn($a) => ['day' => $a->day_name, 'total' => (int) $a->total]);

        // ── Par mois ──────────────────────────────────────────────────────────
        $byMonth = $baseQuery()
            ->selectRaw("DATE_FORMAT(date,'%Y-%m') as month, COUNT(*) as total, SUM(justified=1) as justified")
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn($a) => [
                'month'       => $a->month,
                'total'       => (int) $a->total,
                'justified'   => (int) $a->justified,
                'unjustified' => (int) $a->total - (int) $a->justified,
            ]);

        return response()->json([
            'by_class'    => $byClass,
            'most_absent' => $mostAbsent,
            'by_day'      => $byDay,
            'by_month'    => $byMonth,
        ]);
    }

    // ── Helper ────────────────────────────────────────────────────────────────
    private function appreciation(float $avg): string
    {
        if ($avg >= 18) return 'Excellent';
        if ($avg >= 16) return 'Très bien';
        if ($avg >= 14) return 'Bien';
        if ($avg >= 12) return 'Assez bien';
        if ($avg >= 10) return 'Passable';
        return 'Insuffisant';
    }
}