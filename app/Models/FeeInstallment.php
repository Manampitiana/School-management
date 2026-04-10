<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class FeeInstallment extends Model
{
    protected $fillable = [
        'fee_id', 'admin_id','student_id','academic_year_id',
        'label','amount','due_date','status','amount_paid',
    ];

    protected $casts = [
        'amount'      => 'float',
        'amount_paid' => 'float',
        'due_date'    => 'date',
    ];

    public function fee()         { return $this->belongsTo(Fee::class); }
    public function student()     { return $this->belongsTo(User::class, 'student_id'); }
    public function payments()    { return $this->hasMany(Payment::class); }
    public function academicYear(){ return $this->belongsTo(AcademicYear::class); }

    public function getRemainAttribute(): float
    {
        return max(0, $this->amount - $this->amount_paid);
    }
}