<?php

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{

    
    // ── GET /settings ─────────────────────────────────────────────────────────
    public function index(Request $request)
    {
        // ← Tsy logged in → empty (ho an'ny public pages)
        if (!$request->user()) {
            return response()->json([]);
        }

        return response()->json(Setting::allKeyed(AdminContext::id()));
    }

    // ── PUT /settings ─────────────────────────────────────────────────────────
    public function update(Request $request)
    {
        if ($request->user()->role !== 'admin') abort(403);

        $adminId = AdminContext::id();
        $allowed = ['school_name','school_address','school_phone','school_email','school_motto','currency','grading_max'];

        foreach ($allowed as $key) {
            if ($request->has($key))
                Setting::set($key, $request->input($key), $adminId);
        }

        if ($request->hasFile('school_logo')) {
            $request->validate(['school_logo' => 'image|max:4048']);

            // ← Supprime UNIQUEMENT le logo de CET admin
            $oldLogoUrl = Setting::where('key', 'school_logo')
                ->where('admin_id', $adminId)  // ← filtre strict par admin
                ->value('value');

            if ($oldLogoUrl) {
                // Extrait path relatif depuis URL: /storage/logos/admin_1/xxx.jpg → logos/admin_1/xxx.jpg
                $oldPath = ltrim(str_replace(config('app.url') . '/storage', '', $oldLogoUrl), '/');
                if (Storage::disk('public')->exists($oldPath)) {
                    Storage::disk('public')->delete($oldPath);
                }
            }

            // ← Store dans folder propre à cet admin
            $path = $request->file('school_logo')
                ->store("logos/admin_{$adminId}", 'public');

            Setting::set('school_logo', Storage::url($path), $adminId);
        }

        return response()->json(Setting::allKeyed($adminId));
    }
}