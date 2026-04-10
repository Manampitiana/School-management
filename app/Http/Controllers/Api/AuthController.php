<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'email'       => 'required|string|email|max:255|unique:users,email',
            'password'    => 'required|string|min:8|confirmed',
            'phone'       => 'nullable|string|max:20',
            'address'     => 'nullable|string|max:255',
            'school_name' => 'required|string|max:255',
            'plan'        => 'nullable|string|exists:plans,slug',
        ]);

        $user = User::create([
            'name'        => $validated['name'],
            'email'       => $validated['email'],
            'password'    => bcrypt($validated['password']),
            'role'        => 'admin',
            'phone'       => $validated['phone'] ?? null,
            'address'     => $validated['address'] ?? null,
            'school_name' => $validated['school_name'],
            'matricule'   => null,
        ]);

        // ── Auto-subscribe ─────────────────────────────────────────────────
        $planSlug = $validated['plan'] ?? 'starter';
        $plan     = Plan::where('slug', $planSlug)->where('active', true)->first()
            ?? Plan::where('slug', 'starter')->first();

        if ($plan) {
            Subscription::create([
                'user_id'       => $user->id,
                'plan_id'       => $plan->id,
                'status'        => $plan->is_free ? 'active' : 'trial',
                'starts_at'     => Carbon::now(),
                'trial_ends_at' => $plan->is_free ? null : Carbon::now()->addDays(30),
                'ends_at'       => $plan->is_free ? null : Carbon::now()->addDays(30),
            ]);
        }

        // ── Settings par défaut — IVELAN'NY if($plan) mba ho voaforona foana ──
        foreach ([
            'school_name'    => $validated['school_name'],
            'school_address' => '',
            'school_phone'   => '',
            'school_email'   => $validated['email'],
            'school_logo'    => '',
            'school_motto'   => '',
            'currency'       => 'Ar',
            'grading_max'    => '20',
        ] as $key => $value) {
            \App\Models\Setting::set($key, $value, $user->id);
        }

        $token = $user->createToken('token')->plainTextToken;

        return response()->json([
            'user'    => $user,
            'token'   => $token,
            'plan'    => $plan,
            'message' => "Bienvenue ! Votre école {$validated['school_name']} est créée.",
        ], 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => 'required|string|email',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($credentials)) {
            return response()->json(['error' => 'Identifiants invalides'], 401);
        }

        $user = Auth::user();
        $this->loadUserRelations($user);
        $token = $user->createToken('token')->plainTextToken;

        return response()->json([
            'user'    => $user,
            'token'   => $token,
            'message' => 'Connexion réussie',
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['success' => true, 'message' => 'Déconnexion réussie']);
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name'    => 'sometimes|string|max:255',
            'email'   => 'sometimes|email|unique:users,email,' . $user->id,
            'phone'   => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'gender'  => 'nullable|in:M,F',
            'avatar'  => 'nullable|image|mimes:jpeg,png,jpg,gif|max:8048',
            'subject' => 'nullable|string|max:100',
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
                Storage::disk('public')->delete($user->avatar);
            }
            $validated['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $user->update($validated);
        $this->loadUserRelations($user);

        return response()->json(['user' => $user, 'message' => 'Profil mis à jour avec succès']);
    }

    public function changePassword(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required'],
            'password'         => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'errors' => ['current_password' => ['Mot de passe actuel incorrect']]
            ], 422);
        }

        $user->update(['password' => Hash::make($validated['password'])]);
        return response()->json(['message' => 'Mot de passe modifié avec succès']);
    }

    // ── Helper privé ──────────────────────────────────────────────────────────
    private function loadUserRelations(User $user): void
    {
        if ($user->role === 'teacher') {
            $user->load(['classes:id,name,teacher_id']);
            $user->taught_subjects = \App\Models\Schedule::where('teacher_id', $user->id)
                ->distinct()->pluck('subject')->filter()->values();
        } elseif ($user->role === 'student') {
            $user->load(['classe', 'parent:id,name,email,phone']);
        } elseif ($user->role === 'parent') {
            $currentYear = currentAcademicYear();
            $q = $user->children()
                ->select('id', 'name', 'matricule', 'class_id', 'parent_id', 'avatar')
                ->with('classe:id,name');
            if ($currentYear) $q->where('academic_year_id', $currentYear->id);
            $user->setRelation('children', $q->get());
        }
    }

    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first()
            ], 422);
        }

        $status = Password::sendResetLink(
            $request->only('email')
        );

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json([
                'message' => 'Email de réinitialisation envoyé.'
            ]);
        }

        return response()->json([
            'message' => 'Impossible d\'envoyer le lien.'
        ], 500);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'token' => 'required',
            'email' => 'required|email',
            'password' => 'required|min:6|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->password = Hash::make($password);
                $user->save();
            }
        );

        if ($status == Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Mot de passe réinitialisé avec succès.'
            ]);
        }

        return response()->json([
            'message' => 'Token invalide.'
        ], 400);
    }
}