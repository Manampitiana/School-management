<?php
// app/Models/UpgradeRequest.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UpgradeRequest extends Model
{
    protected $fillable = [
        'user_id', 'plan_id', 'method', 'reference',
        'phone', 'amount', 'status', 'note', 'admin_note',
        'approved_at', 'approved_by',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'amount'      => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}