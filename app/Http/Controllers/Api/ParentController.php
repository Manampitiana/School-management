<?php
// namespace App\Http\Controllers\Api;

// use App\Http\Controllers\Controller;
// use App\Models\User;
// use Illuminate\Http\Request;
// use Illuminate\Support\Str;

// class ParentController extends Controller
// {
//     /**
//      * Display a listing of the resource.
//      */
//     public function index()
//     {
//         $currentYear = currentAcademicYear();
        
//         $parents = User::where('role', 'parent')
//             ->withCount(['children' => function($query) use ($currentYear) {
//                 if ($currentYear) {
//                     $query->where('academic_year_id', $currentYear->id);
//                 }
//             }])
//             ->with(['children' => function($query) use ($currentYear) {
//                 $query->select('id','name','matricule','class_id','parent_id');
//                 if ($currentYear) {
//                     $query->where('academic_year_id', $currentYear->id);
//                 }
//             }])
//             ->orderBy('name')
//             ->get();

//         return response()->json($parents);
//     }

//     /**
//      * Store a newly created resource in storage.
//      */
//     public function store(Request $request)
//     {
//         $validated = $request->validate([
//             'name' => 'required|string|max:255',
//             'email' => 'required|email|unique:users,email',
//             'phone' => 'nullable|string|max:20',
//             'address' => 'nullable|string',
//             'password' => 'nullable|string|min:6',
//         ]);

//         $password = $validated['password'] ?? Str::random(10);

//         $parent = User::create([
//             'name' => $validated['name'],
//             'email' => $validated['email'],
//             'phone' => $validated['phone'] ?? null,
//             'address' => $validated['address'] ?? null,
//             'password' => bcrypt($password),
//             'role' => 'parent',
//         ]);

//         return response()->json([
//             'parent' => $parent->loadCount('children')->load('children:id,name,matricule'),
//             'plain_password' => $password,  // ← ilaina mba haseho ao amin'ny modal
//             'message' => 'Parent ajouté avec succès'
//         ], 201);
//     }

//     /**
//      * Display the specified resource.
//      */
//     public function show(string $id)
//     {
//         $currentYear = currentAcademicYear();
        
//         $parent = User::where('role', 'parent')
//             ->withCount(['children' => function($query) use ($currentYear) {
//                 if ($currentYear) {
//                     $query->where('academic_year_id', $currentYear->id);
//                 }
//             }])
//             ->with(['children' => function($query) use ($currentYear) {
//                 $query->select('id','name','email','matricule','class_id','avatar','parent_id')
//                       ->with('classe:id,name');
//                 if ($currentYear) {
//                     $query->where('academic_year_id', $currentYear->id);
//                 }
//             }])
//             ->findOrFail($id);

//         return response()->json($parent);    
//     }

//     /**
//      * Update the specified resource in storage.
//      */
//     public function update(Request $request, string $id)
//     {
//         $parent = User::where('role', 'parent')->findOrFail($id);	

//         $validated = $request->validate([
//             'name'     => 'sometimes|string|max:255',
//             'email'    => 'sometimes|email|unique:users,email,' . $id,
//             'phone'    => 'nullable|string|max:20',
//             'address'  => 'nullable|string',
//             'password' => 'nullable|string|min:6',
//         ]);

//         //Miova ny password raha nomena
//         if (!empty($validated['password'])) {
//             $validated['password'] = bcrypt($validated['password']);
//         }else {
//             unset($validated['password']);
//         }

//         $parent->update($validated);

//         $currentYear = currentAcademicYear();
//         $parent->loadCount(['children' => function($query) use ($currentYear) {
//             if ($currentYear) {
//                 $query->where('academic_year_id', $currentYear->id);
//             }
//         }])->load(['children' => function($query) use ($currentYear) {
//             $query->select('id','name','matricule','parent_id');
//             if ($currentYear) {
//                 $query->where('academic_year_id', $currentYear->id);
//             }
//         }]);

//         return response()->json([
//             'parent' => $parent,
//             'message' => 'Parent modifié avec succès'
//         ]);
//     }

//     /**
//      * Remove the specified resource from storage.
//      */
//     public function destroy(string $id)
//     {
//         $parent = User::where('role', 'parent')->findOrFail($id);

//         // Raha misy mpianatra mifandray, set null ny parent_id — tsy fafana ny mpianatra
//         if ($parent->children()->count() > 0) {
//             $parent->children()->update(['parent_id' => null]);
//         }

//         $parent->delete();

//         return response()->json([
//             'message' => 'Parent supprimé avec succès'
//         ]);
//     }


//     public function children(Request $request)
//     {
//         $parent = $request->user(); // ny ray aman-dreny mifandray
//         $currentYear = currentAcademicYear();

//         // Raha mampiasa relation "children" ao amin'ny model User
//         $childrenQuery = $parent->children()->with('classe');
        
//         // Filter by active academic year
//         if ($currentYear) {
//             $childrenQuery->where('academic_year_id', $currentYear->id);
//         }
        
//         $children = $childrenQuery->get();

//         return response()->json($children);
//     }
// } 



namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Helpers\AdminContext;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ParentController extends Controller
{
    public function index()
    {
        $adminId     = AdminContext::id(); // ← VAOVAO
        $currentYear = currentAcademicYear();

        $parents = User::where('role', 'parent')
            ->where('admin_id', $adminId) // ← VAOVAO
            ->withCount(['children' => fn($q) => $currentYear ? $q->where('academic_year_id', $currentYear->id) : $q])
            ->with(['children' => function($q) use ($currentYear) {
                $q->select('id','name','matricule','class_id','parent_id');
                if ($currentYear) $q->where('academic_year_id', $currentYear->id);
            }])
            ->orderBy('name')
            ->get();

        return response()->json($parents);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'password' => 'nullable|string|min:6',
        ]);

        $password = $validated['password'] ?? Str::random(10);

        $parent = User::create([
            ...$validated,
            'password' => bcrypt($password),
            'role'     => 'parent',
            'admin_id' => AdminContext::id(), // ← VAOVAO
        ]);

        return response()->json([
            'parent'         => $parent->loadCount('children')->load('children:id,name,matricule'),
            'plain_password' => $password,
            'message'        => 'Parent ajouté avec succès',
        ], 201);
    }

    public function show(string $id)
    {
        $currentYear = currentAcademicYear();
        $parent = User::where('role', 'parent')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->withCount(['children' => fn($q) => $currentYear ? $q->where('academic_year_id', $currentYear->id) : $q])
            ->with(['children' => function($q) use ($currentYear) {
                $q->select('id','name','email','matricule','class_id','avatar','parent_id')->with('classe:id,name');
                if ($currentYear) $q->where('academic_year_id', $currentYear->id);
            }])
            ->findOrFail($id);
        return response()->json($parent);
    }

    public function update(Request $request, string $id)
    {
        $parent = User::where('role', 'parent')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        $validated = $request->validate([
            'name'     => 'sometimes|string|max:255',
            'email'    => 'sometimes|email|unique:users,email,'.$id,
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'password' => 'nullable|string|min:6',
        ]);

        if (!empty($validated['password']))
            $validated['password'] = bcrypt($validated['password']);
        else
            unset($validated['password']);

        $parent->update($validated);
        return response()->json(['parent' => $parent->fresh(), 'message' => 'Parent modifié avec succès']);
    }

    public function destroy(string $id)
    {
        $parent = User::where('role', 'parent')
            ->where('admin_id', AdminContext::id()) // ← VAOVAO
            ->findOrFail($id);

        if ($parent->children()->count() > 0)
            $parent->children()->update(['parent_id' => null]);

        $parent->delete();
        return response()->json(['message' => 'Parent supprimé avec succès']);
    }

    public function children(Request $request)
    {
        $parent      = $request->user();
        $currentYear = currentAcademicYear();

        $q = $parent->children()->with('classe');
        if ($currentYear) $q->where('academic_year_id', $currentYear->id);
        return response()->json($q->get());
    }
}
