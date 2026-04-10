<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BulletinSignature extends Model
{
    protected $fillable = [
        'student_id', 'academic_year_id', 'term',
        'signature_hash', 'general_avg', 'rank',
        'appreciation', 'is_validated', 'validated_by', 'validated_at',
    ];

    protected $casts = [
        'is_validated' => 'boolean',
        'validated_at' => 'datetime',
        'general_avg'  => 'float',
    ];

    public function student()      { return $this->belongsTo(User::class, 'student_id'); }
    public function academicYear() { return $this->belongsTo(AcademicYear::class); }
    public function validator()    { return $this->belongsTo(User::class, 'validated_by'); }

    // ── Génère le hash SHA-256 du bulletin ────────────────────────────────────
    public static function generateHash(
        int    $studentId,
        int    $yearId,
        string $term,
        ?float $generalAvg,
        ?int   $rank
    ): string {
        $secret = config('app.key'); // Laravel APP_KEY comme secret
        $payload = implode('|', [
            $studentId,
            $yearId,
            $term,
            number_format((float) $generalAvg, 2),
            $rank ?? 0,
            $secret,
        ]);
        return hash('sha256', $payload);
    }

    // ── Vérifie un hash ───────────────────────────────────────────────────────
    public static function verify(string $hash): ?self
    {
        return static::where('signature_hash', $hash)
            ->with(['student:id,name,matricule', 'academicYear:id,name', 'validator:id,name'])
            ->first();
    }
}