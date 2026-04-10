<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Grade extends Model
{
    protected $fillable = [
        'student_id',
        'admin_id',
        'class_id',
        'teacher_id',
        'subject',
        'title',
        'type',
        'score',
        'max_score',
        'coefficient',
        'term',
        'date',
        'comment',
        'academic_year_id',
    ];

    protected function casts(): array
    {
        return [
            'score'       => 'float',
            'max_score'   => 'float',
            'coefficient' => 'float',
            'date'        => 'date',
        ];
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function classe()
    {
        return $this->belongsTo(Classe::class, 'class_id');
    }

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
