<?php
// app/Services/PlanLimitService.php

namespace App\Services;

use App\Models\Subscription;
use App\Models\User;

class PlanLimitService
{
    public static function check(int $adminId, string $feature): array
    {
        $sub  = Subscription::where('user_id', $adminId)
                    ->with('plan')
                    ->latest()
                    ->first();

        $plan = $sub?->plan;

        if (!$plan) {
            return ['allowed' => false, 'reason' => 'Aucun plan actif.'];
        }

        return match($feature) {
            'student_limit' => self::checkStudentLimit($adminId, $plan),
            'class_limit'   => self::checkClassLimit($adminId, $plan),

            // ← is_free no ampiasaina fa tsy has_finance
            'finance',
            'pdf_bulletin',
            'export_csv'    => [
                'allowed' => !$plan->is_free,
                'reason'  => "Fonctionnalité réservée au plan Établissement.",
            ],

            default => ['allowed' => true],
        };
    }

    private static function checkStudentLimit(int $adminId, $plan): array
    {
        // null = illimité
        if ($plan->max_students === null) return ['allowed' => true];

        $count = User::where('admin_id', $adminId)
                     ->where('role', 'student')
                     ->count();

        if ($count >= $plan->max_students) {
            return [
                'allowed' => false,
                'reason'  => "Limite atteinte ({$plan->max_students} élèves max). Passez à l'Établissement.",
                'upgrade' => true,
                'current' => $count,
                'max'     => $plan->max_students,
            ];
        }

        return ['allowed' => true];
    }

    private static function checkClassLimit(int $adminId, $plan): array
    {
        // null = illimité
        if ($plan->max_classes === null) return ['allowed' => true];

        $count = \App\Models\Classe::where('admin_id', $adminId)->count();

        if ($count >= $plan->max_classes) {
            return [
                'allowed' => false,
                'reason'  => "Limite atteinte ({$plan->max_classes} classe(s) max). Passez à l'Établissement.",
                'upgrade' => true,
                'current' => $count,
                'max'     => $plan->max_classes,
            ];
        }

        return ['allowed' => true];
    }
}