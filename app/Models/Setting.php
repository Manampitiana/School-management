<?php
// app/Models/Setting.php

namespace App\Models;

use App\Helpers\AdminContext;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['admin_id', 'key', 'value'];

    // ── GET ───────────────────────────────────────────────────────────────────
    public static function get(string $key, $default = null, ?int $adminId = null): mixed
    {
        $adminId = $adminId ?? AdminContext::id();

        return static::where('key', $key)
            ->where('admin_id', $adminId)  // ← FILTRE par admin
            ->value('value') ?? $default;
    }

    // ── SET ───────────────────────────────────────────────────────────────────
    public static function set(string $key, $value, ?int $adminId = null): void
    {
        $adminId = $adminId ?? AdminContext::id();

        static::updateOrCreate(
            ['key' => $key, 'admin_id' => $adminId],  // ← unique par (key + admin_id)
            ['value' => $value]
        );
    }

    // ── ALL KEYED ─────────────────────────────────────────────────────────────
    public static function allKeyed(?int $adminId = null): array
    {
        $adminId = $adminId ?? AdminContext::id();

        return static::where('admin_id', $adminId)  // ← FILTRE par admin
            ->pluck('value', 'key')
            ->toArray();
    }
}