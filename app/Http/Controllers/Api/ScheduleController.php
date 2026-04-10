<?php

namespace App\Http\Controllers\Api;

use App\Helpers\AdminContext;
use App\Http\Controllers\Controller;
use App\Models\Classe;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    // GET /schedules?class_id=X
    public function index(Request $request)
    {
        $currentYear = currentAcademicYear();
        
        $query = Schedule::with(['classe:id,name', 'teacher:id,name'])
        ->where('admin_id', AdminContext::id());

        // Filter by active academic year
        if ($currentYear) {
            $query->where('academic_year_id', $currentYear->id);
        }

        if ($request->class_id) {
            $query->where('class_id', $request->class_id);
        }

        $schedules = $query->orderByRaw("FIELD(day, 'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi')")
                           ->orderBy('start_time')
                           ->get();

        return response()->json($schedules);
    }

    // POST /schedules
    public function store(Request $request)
    {
        $validated = $request->validate([
            'class_id'    => 'required|exists:classes,id',
            'teacher_id'  => 'nullable|exists:users,id',
            'subject'     => 'required|string|max:100',
            'day'         => 'required|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'start_time'  => 'required|date_format:H:i',
            'end_time'    => 'required|date_format:H:i|after:start_time',
            'room'        => 'nullable|string|max:50',
            'color'       => 'nullable|string|max:20',
            'description' => 'nullable|string',
        ]);

        $conflict = Schedule::where('class_id', $validated['class_id'])
            ->where('day', $validated['day'])
            ->where(function ($q) use ($validated) {
                $q->where('start_time', '<', $validated['end_time'])
                  ->where('end_time',   '>', $validated['start_time']);
            })
            ->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'Conflit d\'horaire : un cours existe déjà sur ce créneau.',
                'errors'  => ['time' => ['Créneau horaire déjà occupé pour cette classe.']]
            ], 422);
        }

        $validated['academic_year_id'] = currentAcademicYear()?->id;
        $validated['admin_id'] = AdminContext::id();
        $schedule = Schedule::create($validated);

        return response()->json([
            'schedule' => $schedule->load(['classe:id,name', 'teacher:id,name']),
            'message'  => 'Cours ajouté avec succès',
        ], 201);
    }

    // GET /schedules/{id}
    public function show($id)
    {
        return response()->json(
            Schedule::with(['classe:id,name', 'teacher:id,name'])->findOrFail($id)
        );
    }

    // PUT /schedules/{id}
    public function update(Request $request, $id)
    {
        // $schedule = Schedule::findOrFail($id);
        $schedule = Schedule::where('admin_id', AdminContext::id())->findOrFail($id);

        $validated = $request->validate([
            'class_id'    => 'sometimes|exists:classes,id',
            'teacher_id'  => 'nullable|exists:users,id',
            'subject'     => 'sometimes|string|max:100',
            'day'         => 'sometimes|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'start_time'  => 'sometimes|date_format:H:i',
            'end_time'    => 'sometimes|date_format:H:i|after:start_time',
            'room'        => 'nullable|string|max:50',
            'color'       => 'nullable|string|max:20',
            'description' => 'nullable|string',
        ]);

        $classId   = $validated['class_id']  ?? $schedule->class_id;
        $day       = $validated['day']        ?? $schedule->day;
        $startTime = $validated['start_time'] ?? $schedule->start_time;
        $endTime   = $validated['end_time']   ?? $schedule->end_time;

        $conflict = Schedule::where('class_id', $classId)
            ->where('day', $day)
            ->where('id', '!=', $id)
            ->where(function ($q) use ($startTime, $endTime) {
                $q->where('start_time', '<', $endTime)
                  ->where('end_time',   '>', $startTime);
            })
            ->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'Conflit d\'horaire : un cours existe déjà sur ce créneau.',
                'errors'  => ['time' => ['Créneau horaire déjà occupé pour cette classe.']]
            ], 422);
        }

        $schedule->update($validated);

        return response()->json([
            'schedule' => $schedule->fresh()->load(['classe:id,name', 'teacher:id,name']),
            'message'  => 'Cours modifié avec succès',
        ]);
    }

    // DELETE /schedules/{id}
    public function destroy($id)
    {
        // Schedule::findOrFail($id)->delete();
        Schedule::where('admin_id', AdminContext::id())->findOrFail($id)->delete();
        return response()->json(['message' => 'Cours supprimé avec succès']);
    }

    // GET /students/{id}/schedule
    public function studentSchedule($studentId)
    {
        $student = User::where('role', 'student')->findOrFail($studentId);

        if (!$student->class_id) {
            return response()->json([]);
        }

        $currentYear = currentAcademicYear();
        
        $query = Schedule::where('class_id', $student->class_id)
            ->with('teacher:id,name')
            ->orderByRaw("FIELD(day, 'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi')")
            ->orderBy('start_time');

        // Filter by active academic year
        if ($currentYear) {
            $query->where('academic_year_id', $currentYear->id);
        }

        $schedules = $query->get()
            ->map(fn($s) => [
                'id'           => $s->id,
                'day'          => $s->day,
                'start_time'   => substr($s->start_time, 0, 5),
                'end_time'     => substr($s->end_time, 0, 5),
                'subject'      => $s->subject,
                'teacher_name' => $s->teacher?->name,
                'room'         => $s->room,
                'color'        => $s->color,
                'description'  => $s->description,
            ]);

        return response()->json([
            'schedule'   => $schedules,
            'class_name' => $student->classe?->name,
        ]);
    }

    // ── GET /teachers/{id}/schedule ─────────────────────────────────────────
    // Mamerina schedules grouped by classe + infos classe feno
    public function teacherSchedule($teacherId)
    {
        $currentYear = currentAcademicYear();
        
        $query = Schedule::where('teacher_id', $teacherId)
            ->with([
                'classe:id,name,level,room,academic_year_id',
            ])
            ->orderByRaw("FIELD(day, 'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi')")
            ->orderBy('start_time');

        // Filter by active academic year
        if ($currentYear) {
            $query->where('academic_year_id', $currentYear->id);
        }

        $schedules = $query->get();

        $classeMap = [];

        foreach ($schedules as $s) {
            $cid = $s->class_id;

            if (!isset($classeMap[$cid])) {
                $studentsCount = User::where('role', 'student')
                                     ->where('class_id', $cid)
                                     ->count();

                $classeMap[$cid] = [
                    'id'             => $cid,
                    'name'           => $s->classe?->name,
                    'level'          => $s->classe?->level,
                    'room'           => $s->classe?->room,
                    'academic_year_id' => $s->classe?->academic_year_id,
                    'students_count' => $studentsCount,
                    'subjects'       => [],
                    'schedules'      => [],
                ];
            }

            if ($s->subject && !in_array($s->subject, $classeMap[$cid]['subjects'])) {
                $classeMap[$cid]['subjects'][] = $s->subject;
            }

            $classeMap[$cid]['schedules'][] = [
                'id'          => $s->id,
                'day'         => $s->day,
                'start_time'  => substr($s->start_time, 0, 5),
                'end_time'    => substr($s->end_time, 0, 5),
                'subject'     => $s->subject,
                'room'        => $s->room,
                'color'       => $s->color,
                'description' => $s->description,
                'class_id'    => $cid,
                'class_name'  => $s->classe?->name,
            ];
        }

        return response()->json(array_values($classeMap));
    }
}