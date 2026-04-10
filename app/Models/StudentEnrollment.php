<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentEnrollment extends Model
{
    protected $fillable = [
        'student_id',
        'academic_year_id',
        'class_id',
        'status',
        'final_average',
        'rank',
        'notes',
    ];

    protected $casts = [
        'final_average' => 'float',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function classe()
    {
        return $this->belongsTo(Classe::class, 'class_id');
    }
}
