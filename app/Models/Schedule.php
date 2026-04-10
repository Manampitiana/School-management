<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Schedule extends Model
{
    protected $fillable = [
        'class_id',
        'admin_id',
        'teacher_id',
        'subject',
        'day',
        'start_time',
        'end_time',
        'room',
        'color',
        'description',
        'academic_year_id',
    ];

    protected function casts(): array
    {
        return [
            'start_time' => 'string',
            'end_time'   => 'string',
        ];
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    // ── Relations ─────────────────────────────────────────
    public function classe()
    {
        return $this->belongsTo(Classe::class, 'class_id');
    }

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
