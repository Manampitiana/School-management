<?php

use App\Helpers\AdminContext;
use App\Http\Controllers\Api\AbsenceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClasseController;
use App\Http\Controllers\Api\GradeController;
use App\Http\Controllers\Api\ParentController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\BulletinController;
use App\Http\Controllers\Api\StudentClasseController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\AcademicYearController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PlanController;
use App\Http\Controllers\Api\PlanManagementController;
use App\Http\Controllers\Api\StatisticsController;
use App\Http\Controllers\Api\SuperAdminController;
use App\Http\Controllers\Api\UpgradeRequestController;
use App\Models\AcademicYear;
use App\Models\FeeInstallment;
use App\Models\Grade;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ══════════════════════════════════════════════════════════════════════════════
// PUBLIC ROUTES — tsy mila auth
// ══════════════════════════════════════════════════════════════════════════════
Route::post('/register', [AuthController::class, 'register'])->middleware('guest');
Route::post('/verify-email',  [AuthController::class, 'verifyEmail']); 
Route::post('/resend-code',   [AuthController::class, 'resendCode']);  
Route::post('/login',    [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::post('/contact', [ContactController::class, 'store']); 
Route::get('/plans',     [PlanController::class, 'index']);
Route::get('/verify-bulletin/{hash}', [BulletinController::class, 'verify']);
Route::get('/check-admin', fn() => response()->json([
    'exists' => \App\Models\User::where('role', 'admin')->exists()
]));
// Public settings (navbar DefaultLayout — tsy logged in)
Route::get('/public-settings/{adminId}', function ($adminId) {
    return response()->json([
        'school_name' => \App\Models\Setting::get('school_name', '', (int)$adminId),
        'school_logo' => \App\Models\Setting::get('school_logo', '', (int)$adminId),
         // ← VAOVAO ireto
        'school_email'   => \App\Models\Setting::get('school_email',   '', (int)$adminId),
        'school_phone'   => \App\Models\Setting::get('school_phone',   '', (int)$adminId),
        'school_address' => \App\Models\Setting::get('school_address', '', (int)$adminId),
    ]);

});

// ══════════════════════════════════════════════════════════════════════════════
// SUPER ADMIN ROUTES — auth only, tsy mila subscription
// ══════════════════════════════════════════════════════════════════════════════
Route::middleware('auth:sanctum')->prefix('superadmin')->group(function () {
    Route::get('/dashboard',                [SuperAdminController::class,    'dashboard']);
    Route::get('/schools',                  [SuperAdminController::class,    'schools']);
    Route::get('/schools/{id}',             [SuperAdminController::class,    'showSchool']);
    Route::post('/schools/{id}/plan',       [SuperAdminController::class,    'changePlan']);
    Route::post('/schools/{id}/suspend',    [SuperAdminController::class,    'suspend']);
    Route::post('/schools/{id}/reactivate', [SuperAdminController::class,    'reactivate']);
    Route::delete('/schools/{id}',          [SuperAdminController::class,    'deleteSchool']);
    Route::get('/revenue',                  [SuperAdminController::class,    'revenue']);
    Route::get('/upgrade-requests',                [UpgradeRequestController::class, 'index']);
    Route::post('/upgrade-requests/{id}/approve',  [UpgradeRequestController::class, 'approve']);
    Route::post('/upgrade-requests/{id}/reject',   [UpgradeRequestController::class, 'reject']);
    Route::get('/plans',                    [PlanManagementController::class, 'index']);
    Route::post('/plans',                   [PlanManagementController::class, 'store']);
    Route::put('/plans/{id}',               [PlanManagementController::class, 'update']);
    Route::delete('/plans/{id}',            [PlanManagementController::class, 'destroy']);
    Route::post('/plans/reorder',           [PlanManagementController::class, 'reorder']);
});

// ══════════════════════════════════════════════════════════════════════════════
// AUTH ONLY — tsy mila subscription (logout, profile, upgrade, subscription)
// ══════════════════════════════════════════════════════════════════════════════
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout',           [AuthController::class, 'logout']);
    Route::post('/profile',          [AuthController::class, 'updateProfile']);
    Route::post('/profile/password', [AuthController::class, 'changePassword']);
    Route::get('/faq', [FaqController::class, 'indexPublic']);


    // Subscription management — tsy mila subscription check (sinon loop infini)
    Route::post('/subscribe',              [PlanController::class,          'subscribe']);
    Route::get('/subscription',            [PlanController::class,          'current']);
    Route::post('/upgrade-request',        [UpgradeRequestController::class, 'store']);
    Route::get('/upgrade-request/status',  [UpgradeRequestController::class, 'status']);

    Route::get('/me', function (Request $request) {
        $user = $request->user();
        if ($user->role === 'student') {
            $user->load(['classe.academicYear:id,name', 'parent:id,name,email,phone']);
        } elseif ($user->role === 'teacher') {
            $user->load(['classes:id,name,teacher_id']);
            $user->taught_subjects = \App\Models\Schedule::where('teacher_id', $user->id)
                ->distinct()->pluck('subject')->filter()->values();
        } elseif ($user->role === 'parent') {
            $user->load(['children:id,name,matricule,class_id,parent_id', 'children.classe:id,name']);
        }
        return $user;
    });
});

// ══════════════════════════════════════════════════════════════════════════════
// PROTECTED ROUTES — auth + subscription required
// ══════════════════════════════════════════════════════════════════════════════
Route::middleware(['auth:sanctum', 'subscription'])->group(function () {

    // ── Settings ──────────────────────────────────────────────────────────────
    Route::get('/settings',       [SettingController::class, 'index']);
    Route::post('/settings',      [SettingController::class, 'update']);
    Route::post('/settings/logo', [SettingController::class, 'uploadLogo']);

    // ── Admin Dashboard ───────────────────────────────────────────────────────
    Route::get('/admin/dashboard', [AdminDashboardController::class, 'index']);
    // -- Contacts (Admin mijery + mamaly messages)
    Route::get('/contacts', [ContactController::class, 'index']);
    Route::patch('/contacts/{id}/mark-read', [ContactController::class, 'markRead']);
    Route::post('/contacts/{id}/reply', [ContactController::class, 'reply']);
    Route::delete('/contacts/{id}', [ContactController::class, 'destroy']);
    Route::get('/contacts/unread-count', [ContactController::class, 'unreadCount']);
    // ── Academic Years ────────────────────────────────────────────────────────
    Route::get('/academic-years/current/active',     [AcademicYearController::class, 'current']);
    Route::post('/academic-years/{id}/close',        [AcademicYearController::class, 'close']);
    Route::post('/academic-years/{id}/activate',     [AcademicYearController::class, 'activate']);
    Route::post('/academic-years/{id}/promote',      [AcademicYearController::class, 'promoteStudents']);
    Route::post('/academic-years/{id}/copy-classes', [AcademicYearController::class, 'copyClasses']);
    Route::apiResource('academic-years', AcademicYearController::class);

    // ── Students ──────────────────────────────────────────────────────────────
    Route::apiResource('students', StudentController::class);
    Route::get('/students/{id}/classe',   [StudentClasseController::class, 'studentClasse']);
    Route::get('/students/{id}/schedule', [ScheduleController::class,      'studentSchedule']);
    Route::get('/students/{id}/grades',   [GradeController::class,         'studentGrades']);
    Route::get('/student/dashboard', function (Request $request) {

        $student = $request->user();

        if ($student->role !== 'student') {
            abort(403);
        }

        $currentYear = currentAcademicYear();
        $adminId = AdminContext::id();

        // ── Student + classe ─────────────────────────
        $student->load('classe:id,name,level');

        // ── Grades ───────────────────────────────────
        $grades = \App\Models\Grade::where('student_id', $student->id)
            ->where('admin_id', $adminId)
            ->where('academic_year_id', $currentYear?->id)
            ->orderByDesc('date')
            ->get([
                'id',
                'subject',
                'title',
                'score',
                'max_score',
                'coefficient',
                'date'
            ]);

        // ── Moyenne par matière ──────────────────────
        $avgBySubject = $grades
            ->groupBy('subject')
            ->map(function ($items, $subject) {

                $totalScore = $items->sum(fn($g) => $g->score * $g->coefficient);
                $totalCoef  = $items->sum('coefficient');

                return [
                    'subject' => $subject,
                    'avg' => $totalCoef
                        ? round($totalScore / $totalCoef, 2)
                        : null
                ];
            })
            ->values();

        // ── Absences ─────────────────────────────────
        $absences = \App\Models\Absence::where('student_id', $student->id)
            ->where('admin_id', $adminId)
            ->where('academic_year_id', $currentYear?->id)
            ->orderByDesc('date')
            ->get([
                'id',
                'date',
                'period',
                'justified'
            ]);

        // ── Finance ──────────────────────────────────
        $installments = \App\Models\FeeInstallment::where('student_id', $student->id)
            ->with([
                'payments' => fn($q) => $q->where('status', 'paid')
            ])
            ->get([
                'id',
                'label',
                'amount'
            ]);

        // ── Schedule ─────────────────────────────────
        $schedules = \App\Models\Schedule::where('class_id', $student->class_id)
            ->where('admin_id', $adminId)
            ->where('academic_year_id', $currentYear?->id)
            ->with('teacher:id,name')
            ->orderBy('day')
            ->orderBy('start_time')
            ->get([
                'id',
                'day',
                'subject',
                'teacher_id',
                'room',
                'start_time',
                'end_time',
                'color'
            ]);

        return response()->json([
            'student' => $student,
            'grades' => $grades,
            'avg_by_subject' => $avgBySubject,
            'absences' => $absences,
            'installments' => $installments,
            'schedules' => $schedules,
        ]);
    });

    // ── Absences ──────────────────────────────────────────────────────────────
    Route::get('/absences/summary',      [AbsenceController::class, 'summary']);
    Route::get('/absences/student/{id}', [AbsenceController::class, 'studentAbsences']);
    Route::post('/absences/bulk',        [AbsenceController::class, 'bulk']);
    Route::apiResource('absences', AbsenceController::class);

    // ── Classes ───────────────────────────────────────────────────────────────
    Route::apiResource('classes', ClasseController::class);

    // ── Parents ───────────────────────────────────────────────────────────────
    Route::apiResource('parents', ParentController::class);
    Route::get('/parent/children',   [ParentController::class, 'children']);
    Route::get('/parent/dashboard', function (Request $request) {
        $parent = $request->user();
        if ($parent->role !== 'parent') abort(403);

        // Academic Year
        $currentYear = AcademicYear::where('is_active', 1)->first();

        // Children
        $children = User::where('parent_id', $parent->id)
            ->with('classe:id,name,level')
            ->get(['id', 'name', 'matricule', 'class_id', 'avatar', 'birth_date']);

        $childIds = $children->pluck('id');

        // Recent Grades
        $recentGrades = Grade::whereIn('student_id', $childIds)
            ->where('academic_year_id', $currentYear->id) // <--- eto
            ->with('student:id,name')
            ->orderByDesc('date')
            ->limit(10)
            ->get();

        // Installments / Fees
        $installments = FeeInstallment::whereIn('student_id', $childIds)
            ->where('academic_year_id', $currentYear->id) // <--- eto koa
            ->with([
                'fee:id,label,type',
                'payments' => fn($q) => $q->where('status', 'paid')
            ])->get();

        return response()->json([
            'parent'        => $parent,
            'children'      => $children,
            'recent_grades' => $recentGrades,
            'finance'       => [
                'total_expected' => $installments->sum('amount'),
                'total_paid'     => $installments->flatMap->payments->sum('amount'),
                'total_pending'  => $installments->sum('amount') - $installments->flatMap->payments->sum('amount'),
            ],
            'installments'  => $installments,
            'academic_year' => $currentYear, // raha tianao ho ao amin'ny JSON koa
        ]);
    });
    // ── Teachers ──────────────────────────────────────────────────────────────
    Route::apiResource('teachers', TeacherController::class);
    Route::get('/teachers/{id}/schedule', [ScheduleController::class, 'teacherSchedule']);
    Route::get('/teachers/{id}/students', [TeacherController::class,  'myStudents']);
    Route::get('/teachers/{id}/classes',  [TeacherController::class,  'classes']);

    // ── Bulletins ─────────────────────────────────────────────────────────────
    Route::get('/bulletin/{studentId}/{term}',        [BulletinController::class, 'show']);
    Route::get('/bulletins',                          [BulletinController::class, 'index']);
    Route::post('/bulletin/{studentId}/{term}/sign',  [BulletinController::class, 'sign']);

    // ── Schedules ─────────────────────────────────────────────────────────────
    Route::apiResource('schedules', ScheduleController::class);

    // ── Grades ────────────────────────────────────────────────────────────────
    Route::post('/grades/bulk',  [GradeController::class, 'bulk']);
    Route::apiResource('grades', GradeController::class);

    // ── Finance ───────────────────────────────────────────────────────────────
    Route::get('/finance/overview',             [PaymentController::class, 'adminOverview']);
    Route::get('/payments',                     [PaymentController::class, 'index']);
    Route::post('/payments',                    [PaymentController::class, 'store']);
    Route::get('/payments/export',              [PaymentController::class, 'exportCsv']);
    Route::get('/payments/{id}/recu',           [PaymentController::class, 'recu']);
    Route::get('/payments/student/{studentId}', [PaymentController::class, 'studentSummary']);
    Route::get('/fees',                         [PaymentController::class, 'indexFees']);
    Route::post('/fees',                        [PaymentController::class, 'createFee']);
    Route::put('/fees/{id}',                    [PaymentController::class, 'updateFee']);
    Route::delete('/fees/{id}',                 [PaymentController::class, 'deleteFee']);
    Route::post('/fees/{feeId}/assign',         [PaymentController::class, 'assignToStudents']);

    //--Statistique
    Route::prefix('statistics')->group(function () {
        Route::get('/overview',  [StatisticsController::class, 'overview']);
        Route::get('/grades',    [StatisticsController::class, 'grades']);
        Route::get('/absences',  [StatisticsController::class, 'absences']);
    });

    //Faq
    Route::apiResource('/faqs', FaqController::class);

});
