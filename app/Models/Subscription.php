<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'plan_id',
        'status',
        'trial_ends_at',
        'starts_at',
        'ends_at',
        'suspended_at', 
        'suspend_reason',
    ];

    protected $casts = [
        'trial_ends_at' => 'datetime',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'suspended_at'  => 'datetime',
    ];

    // Relation vers user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Relation vers plan
    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }
}