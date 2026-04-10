<?php

use App\Models\AcademicYear;

if (!function_exists('currentAcademicYear')) {
    function currentAcademicYear(): ?AcademicYear
    {
        $adminId = \App\Helpers\AdminContext::id();

        // Raha tsy misy adminId (public route) → null
        if (!$adminId) return null;

        return AcademicYear::where('is_active', true)
            ->where('admin_id', $adminId)
            ->first();
    }
}