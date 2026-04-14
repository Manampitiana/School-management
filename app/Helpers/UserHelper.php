<?php
namespace App\Helpers;

use App\Mail\WelcomeMail;
use Illuminate\Support\Facades\Mail;

class UserHelper
{
    /**
     * Mandefa welcome email miaraka amin'ny credentials
     */
    public static function sendWelcomeEmail(
        $user,
        string $plainPassword,
        string $schoolName
    ): void {
        try {
            Mail::to($user->email)->send(new WelcomeMail(
                userName:      $user->name,
                userEmail:     $user->email,
                plainPassword: $plainPassword,
                role:          $user->role,
                schoolName:    $schoolName,
                loginUrl:      config('app.frontend_url') . '/login',
            ));
        } catch (\Exception $e) {
            \Log::error('Welcome mail failed: ' . $e->getMessage());
        }
    }
}