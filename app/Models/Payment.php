<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'student_id', 'admin_id', 'fee_installment_id','academic_year_id','received_by',
        'amount','method','status','reference','transaction_id','notes','paid_at',
    ];

    protected $casts = [
        'amount'  => 'float',
        'paid_at' => 'datetime',
    ];

    public function student()      { return $this->belongsTo(User::class, 'student_id'); }
    public function installment()  { return $this->belongsTo(FeeInstallment::class, 'fee_installment_id'); }
    public function receiver()     { return $this->belongsTo(User::class, 'received_by'); }
    public function academicYear() { return $this->belongsTo(AcademicYear::class); }

    // ── Génère référence lisible PAY-2026-000001 ──────────────────────────────
    protected static function booted(): void
    {
        static::creating(function (Payment $payment) {
            if (!$payment->reference) {
                $year  = now()->year;
                $count = static::whereYear('created_at', $year)->count() + 1;
                $payment->reference = sprintf('PAY-%d-%06d', $year, $count);
            }
            if (!$payment->paid_at && $payment->status === 'paid') {
                $payment->paid_at = now();
            }
        });
    }
}