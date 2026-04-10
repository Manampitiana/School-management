<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Fee extends Model
{
    protected $fillable = [
        'class_id', 'admin_id','academic_year_id','label','amount',
        'type','description','is_active',
    ];

    protected $casts = [
        'amount'    => 'float',
        'is_active' => 'boolean',
    ];

    public function classe()       { return $this->belongsTo(Classe::class, 'class_id'); }
    public function academicYear() { return $this->belongsTo(AcademicYear::class); }
    public function installments() { return $this->hasMany(FeeInstallment::class); }
}