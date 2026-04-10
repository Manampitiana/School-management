<?php
// ── app/Helpers/AdminContext.php ──────────────────────────────────────────────

namespace App\Helpers;

use Illuminate\Support\Facades\Auth;

class AdminContext
{
    /**
     * Mamerina ny admin_id ara-dalàna:
     *
     * - Admin logged in          → id azy
     * - Teacher/Student/Parent   → admin_id stored tamin'ny creation azy
     * - Tsy logged in            → null
     */
    public static function id(): ?int
    {
        $user = Auth::user();

        if (!$user) return null;

        return match($user->role) {
            'admin'  => $user->id,
            default  => $user->admin_id,
        };
    }
}