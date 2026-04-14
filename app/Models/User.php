<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'admin_id',
        'gender',
        'phone',
        'address',
        'subject',
        'avatar',
        'birth_date',
        'matricule',      
        'class_id',
        'parent_id',
        'academic_year_id',
        'school_name',
        'last_login_at',
        'last_login_ip',
        'verification_code',
        'verification_code_expires_at',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'birth_date' => 'date',
            'last_login_at' => 'datetime',
        ];
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    // Relationships
    public function classe()
    {
        return $this->belongsTo(Classe::class, 'class_id');
    }

    public function parent()
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    // public function parents()
    // {
    //     return $this->belongsToMany(User::class, 'parent_student', 'student_id', 'parent_id');
    // }

    public function children()
    {
        return $this->hasMany(User::class,  'parent_id');
    }

    // public function children()
    // {
    //     return $this->belongsToMany(User::class, 'parent_student', 'parent_id', 'student_id');
    // }

    // Raha mila ny taranja ampianarin'ny mpampianatra
    // public function subjects() // ho an'ny mpampianatra
    // {
    //     return $this->belongsToMany(Subject::class, 'subject_teacher', 'teacher_id', 'subject_id');
    // }
    public function subjects() // ho an'ny mpampianatra
    {
        return $this->belongsToMany(Schedule::class, 'subject_teacher', 'teacher_id', 'subject_id');
    }


    public function classes() {
        return $this->hasMany(Classe::class, 'teacher_id');
    }

    // ── Teacher titulaire ─────────────────────────────────────────────────────
    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    // ── Élèves de la classe ───────────────────────────────────────────────────
    public function students()
    {
        return $this->hasMany(User::class, 'admin_id', 'class_id')
                    ->where('role', 'student');
    }

    // ── Emplois du temps ──────────────────────────────────────────────────────
    public function schedules()
    {
        return $this->hasMany(Schedule::class, 'class_id');
    }

    // ── Notes de la classe ────────────────────────────────────────────────────
    public function grades()
    {
        return $this->hasMany(Grade::class, 'class_id');
    }

    // Relation subscription(s)
    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
    public function subscription()
    {
        return $this->hasOne(\App\Models\Subscription::class, 'user_id');
    }

    // Optionnel: subscription active farany
    public function activeSubscription()
    {
        return $this->hasOne(Subscription::class)
                    ->where('status', 'active')
                    ->latest('ends_at');
    }
    public function teachers()
    {
        return $this->hasMany(User::class, 'admin_id')->where('role', 'teacher');
    }
}