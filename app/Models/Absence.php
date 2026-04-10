<?php
// app/Models/Absence.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Absence extends Model
{
    protected $fillable = [
        'student_id', 'admin_id','class_id','academic_year_id','recorded_by','subject_id',
        'date','period','start_time','end_time',
        'justified','justification','notes',
    ];

    protected $casts = [
        'date'      => 'date',
        'justified' => 'boolean',
    ];

    public function student()    { return $this->belongsTo(User::class, 'student_id'); }
    public function classe()     { return $this->belongsTo(Classe::class, 'class_id'); }
    public function recorder()   { return $this->belongsTo(User::class, 'recorded_by'); }
    public function subject()    { return $this->belongsTo(Subject::class); }
}