<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Models\{Classe, Grade, Schedule, User, Payment, FeeInstallment, Absence, AcademicYear};
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $adminId     = AdminContext::id(); // ← VAOVAO — iray ihany ny fanovana lehibe
        $currentYear = AcademicYear::where('is_active', true)
            ->where('admin_id', $adminId) // ← VAOVAO
            ->first();

        // ── 1. Stats ──────────────────────────────────────────────────────────
        $studentsQuery = User::where('role','student')->where('admin_id', $adminId); // ← VAOVAO
        if ($currentYear) $studentsQuery->where('academic_year_id', $currentYear->id);
        $totalStudents = $studentsQuery->count();

        $totalTeachers = User::where('role','teacher')->where('admin_id', $adminId)->count(); // ← VAOVAO

        $classesQuery = Classe::where('admin_id', $adminId); // ← VAOVAO
        if ($currentYear) $classesQuery->where('academic_year_id', $currentYear->id);
        $totalClasses = $classesQuery->count();

        $totalParents = User::where('role','parent')
            ->where('admin_id', $adminId) // ← VAOVAO
            ->withCount(['children' => fn($q) => $currentYear ? $q->where('academic_year_id',$currentYear->id) : $q])
            ->having('children_count','>',0)->count();

        // ── 2. Évolution élèves ───────────────────────────────────────────────
        $thisMonthQ = User::where('role','student')->where('admin_id',$adminId) // ← VAOVAO
            ->whereMonth('created_at',now()->month)->whereYear('created_at',now()->year);
        if ($currentYear) $thisMonthQ->where('academic_year_id',$currentYear->id);

        $lastMonthQ = User::where('role','student')->where('admin_id',$adminId) // ← VAOVAO
            ->whereMonth('created_at',now()->subMonth()->month)->whereYear('created_at',now()->subMonth()->year);
        if ($currentYear) $lastMonthQ->where('academic_year_id',$currentYear->id);

        $newTeachers = User::where('role','teacher')->where('admin_id',$adminId) // ← VAOVAO
            ->whereMonth('created_at',now()->month)->whereYear('created_at',now()->year)->count();

        // ── 3. Élèves récents ─────────────────────────────────────────────────
        $recentQ = User::where('role','student')->where('admin_id',$adminId) // ← VAOVAO
            ->with('classe:id,name')->select('id','name','matricule','class_id','avatar','created_at')
            ->orderByDesc('created_at')->limit(5);
        if ($currentYear) $recentQ->where('academic_year_id',$currentYear->id);
        $recentStudents = $recentQ->get()->map(fn($s) => [
            'id'=>$s->id,'name'=>$s->name,'matricule'=>$s->matricule,
            'avatar'=>$s->avatar,'class_name'=>$s->classe?->name??'—','created_at'=>$s->created_at,
        ]);

        // ── 4. Classes occupation ─────────────────────────────────────────────
        $classOccQ = Classe::where('admin_id',$adminId) // ← VAOVAO
            ->withCount(['students'=>fn($q)=>$currentYear?$q->where('academic_year_id',$currentYear->id):$q])
            ->with('teacher:id,name')->orderBy('name');
        if ($currentYear) $classOccQ->where('academic_year_id',$currentYear->id);
        $classesOccupation = $classOccQ->get()->map(fn($c)=>[
            'id'=>$c->id,'name'=>$c->name,'level'=>$c->level,
            'students_count'=>$c->students_count,'teacher_name'=>$c->teacher?->name,
        ]);

        // ── 5. Moyenne par classe ─────────────────────────────────────────────
        $avgQ = Grade::where('admin_id',$adminId) // ← VAOVAO
            ->select('class_id',DB::raw('ROUND(SUM(score*coefficient)/SUM(coefficient),2) as avg_score'),DB::raw('COUNT(*) as grades_count'))
            ->groupBy('class_id')->with('classe:id,name');
        if ($currentYear) $avgQ->where('academic_year_id',$currentYear->id);
        $avgByClass = $avgQ->get()->map(fn($g)=>[
            'class_id'=>$g->class_id,'class_name'=>$g->classe?->name??'—',
            'avg_score'=>(float)$g->avg_score,'grades_count'=>$g->grades_count,
        ]);

        // ── 6. Emplois du temps aujourd'hui ──────────────────────────────────
        $dayMap = ['Lundi'=>'Lundi','Mardi'=>'Mardi','Mercredi'=>'Mercredi','Jeudi'=>'Jeudi','Vendredi'=>'Vendredi','Samedi'=>'Samedi'];
        $todayFr = ucfirst(now()->locale('fr_FR')->isoFormat('dddd'));
        $todayEnum = $dayMap[$todayFr] ?? null;
        $todaySchedules = [];
        if ($todayEnum) {
            $sQ = Schedule::where('day',$todayEnum)->where('admin_id',$adminId) // ← VAOVAO
                ->with(['classe:id,name','teacher:id,name'])->orderBy('start_time')->limit(8);
            if ($currentYear) $sQ->where('academic_year_id',$currentYear->id);
            $todaySchedules = $sQ->get()->map(fn($s)=>[
                'id'=>$s->id,'start_time'=>substr($s->start_time,0,5),'end_time'=>substr($s->end_time,0,5),
                'subject'=>$s->subject,'class_name'=>$s->classe?->name,'teacher_name'=>$s->teacher?->name,
                'room'=>$s->room,'color'=>$s->color,
            ]);
        }

        // ── 7. Top 5 élèves ───────────────────────────────────────────────────
        $topQ = Grade::where('admin_id',$adminId) // ← VAOVAO
            ->select('student_id',DB::raw('ROUND(SUM(score*coefficient)/SUM(coefficient),2) as avg_score'))
            ->groupBy('student_id')->orderByDesc('avg_score')->limit(5)->with('student:id,name,matricule,class_id,avatar');
        if ($currentYear) $topQ->where('academic_year_id',$currentYear->id);
        $topStudents = $topQ->get()->map(fn($g)=>[
            'id'=>$g->student_id,'name'=>$g->student?->name,'matricule'=>$g->student?->matricule,
            'avatar'=>$g->student?->avatar,'class_id'=>$g->student?->class_id,'avg_score'=>(float)$g->avg_score,
        ]);

        // ── 8. Finance ────────────────────────────────────────────────────────
        $totalExpected = FeeInstallment::where('admin_id',$adminId) // ← VAOVAO
            ->when($currentYear,fn($q)=>$q->whereHas('fee',fn($fq)=>$fq->where('academic_year_id',$currentYear->id)))
            ->sum('amount');

        $totalPaid = Payment::where('admin_id',$adminId) // ← VAOVAO
            ->when($currentYear,fn($q)=>$q->where('academic_year_id',$currentYear->id))
            ->where('status','paid')->sum('amount');

        $collectionRate = $totalExpected > 0 ? round(($totalPaid/$totalExpected)*100,1) : 0;

        $rawMonthly = Payment::where('admin_id',$adminId) // ← VAOVAO
            ->when($currentYear,fn($q)=>$q->where('academic_year_id',$currentYear->id))
            ->where('status','paid')->where('paid_at','>=',Carbon::now()->subMonths(11)->startOfMonth())
            ->select(DB::raw("DATE_FORMAT(paid_at,'%Y-%m') as month"),DB::raw('SUM(amount) as total'),DB::raw('COUNT(*) as count'))
            ->groupBy('month')->orderBy('month')->get()->keyBy('month');

        $monthlyPayments = [];
        for ($i=11;$i>=0;$i--) {
            $m = Carbon::now()->subMonths($i)->format('Y-m');
            $row = $rawMonthly->get($m);
            $monthlyPayments[] = ['month'=>$m,'label'=>Carbon::createFromFormat('Y-m',$m)->locale('fr_FR')->isoFormat('MMM YY'),'total'=>$row?(float)$row->total:0,'count'=>$row?(int)$row->count:0];
        }

        $recentPayments = Payment::where('admin_id',$adminId) // ← VAOVAO
            ->with(['student:id,name,matricule','installment:id,label,fee_id','installment.fee:id,label,type'])
            ->when($currentYear,fn($q)=>$q->where('academic_year_id',$currentYear->id))
            ->where('status','paid')->latest('paid_at')->limit(5)->get();

        // ── 9. Absences ───────────────────────────────────────────────────────
        $absencesThisMonth = Absence::where('admin_id',$adminId) // ← VAOVAO
            ->whereMonth('date',now()->month)->whereYear('date',now()->year)->count();
        $absencesJustified = Absence::where('admin_id',$adminId) // ← VAOVAO
            ->whereMonth('date',now()->month)->whereYear('date',now()->year)->where('justified',true)->count();

        $rawAbs = Absence::where('admin_id',$adminId) // ← VAOVAO
            ->where('date','>=',Carbon::now()->subDays(29)->toDateString())
            ->select(DB::raw('DATE(date) as day'),DB::raw('COUNT(*) as total'))
            ->groupBy('day')->orderBy('day')->get()->keyBy('day');

        $absenceCurve = [];
        for ($i=29;$i>=0;$i--) {
            $day = Carbon::now()->subDays($i)->format('Y-m-d');
            $absenceCurve[] = ['day'=>$day,'label'=>Carbon::parse($day)->format('d/m'),'total'=>$rawAbs->has($day)?(int)$rawAbs[$day]->total:0];
        }

        return response()->json([
            'stats' => ['total_students'=>$totalStudents,'total_teachers'=>$totalTeachers,'total_classes'=>$totalClasses,'total_parents'=>$totalParents,'student_change'=>$thisMonthQ->count()-$lastMonthQ->count(),'new_teachers_this_month'=>$newTeachers],
            'recent_students'=>$recentStudents,'classes_occupation'=>$classesOccupation,
            'avg_by_class'=>$avgByClass,'today_schedules'=>$todaySchedules,'top_students'=>$topStudents,'today'=>$todayFr,
            'finance'=>['total_expected'=>(float)$totalExpected,'total_paid'=>(float)$totalPaid,'total_pending'=>(float)($totalExpected-$totalPaid),'collection_rate'=>$collectionRate],
            'monthly_payments'=>$monthlyPayments,'recent_payments'=>$recentPayments,
            'absences'=>['this_month'=>$absencesThisMonth,'justified'=>$absencesJustified,'unjustified'=>$absencesThisMonth-$absencesJustified],
            'absence_curve'=>$absenceCurve,'academic_year'=>$currentYear,
        ]);
    }
}