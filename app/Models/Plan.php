<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'price',
        'currency',
        'period',
        'is_free',
        'is_contact',
        'highlighted',
        'max_students',
        'max_classes',
        'features',
        'active',
        'sort_order',
    ];

    // Cast JSON features to array automatically
    protected $casts = [
        'features' => 'array',
        'is_free' => 'boolean',
        'is_contact' => 'boolean',
        'highlighted' => 'boolean',
        'active' => 'boolean',
    ];

    // Relation with subscriptions
    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
}