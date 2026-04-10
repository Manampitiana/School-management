<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Classe extends Model
{
    protected $fillable = [
        'name', 
        'admin_id',
        'level', 
        'room',
        'academic_year_id', 
        'teacher_id', 
        'description',
    ];

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function students()
    {
        return $this->hasMany(User::class, 'class_id')
                    ->where('role', 'student')
                    ->where(function($query) {
                        if ($this->academic_year_id) {
                            $query->where('academic_year_id', $this->academic_year_id);
                        }
                    });
    }
}
