<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FaqController extends Controller
{
    /**
     * GET /admin/faqs
     * Lisitry ny FAQ an'ity admin ity ihany (ho an'ny tableau de bord admin)
     */
    public function index(Request $request)
    {
        $adminId = $request->user()->id;

        $faqs = Faq::where('admin_id', $adminId)
                    ->orderBy('order', 'asc')
                    ->get();

        return response()->json($faqs);
    }

    /**
     * GET /faqs (public)
     * Lisitry ny FAQ active rehetra (tsy misy sivana admin, ho an'ny mpijery)
     * Raha tianao ny hampiseho ny an'ny sekoliny ihany dia ilaina ny mandefa school_id avy amin'ny mpampiasa
     */
    public function indexPublic(Request $request)
    {
        $user = $request->user();

        if($user->role === 'admin') {
            $adminId = $user->id;
        }else{
            $adminId = $user->admin_id;
        }

        $faqs = Faq::where('admin_id', $adminId)
                    ->where('is_active', true)
                    ->orderBy('order', 'asc')
                    ->get();
                    
        return response()->json($faqs);
    }

    /**
     * POST /admin/faqs
     * Mamorona FAQ vaovao ho an'ity admin ity
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'question'  => 'required|string|max:255',
            'answer'    => 'required|string',
            'order'     => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $faq = Faq::create([
            'question'   => $request->question,
            'answer'     => $request->answer,
            'order'      => $request->order ?? 0,
            'is_active'  => $request->is_active ?? true,
            'admin_id'   => $request->user()->id,   // ❗ Otomatisiana
        ]);

        return response()->json($faq, 201);
    }

    /**
     * GET /admin/faqs/{id}
     * Maka FAQ iray (an'ity admin ity ihany)
     */
    public function show(Request $request, $id)
    {
        $faq = Faq::where('admin_id', $request->user()->id)->findOrFail($id);
        return response()->json($faq);
    }

    /**
     * PUT /admin/faqs/{id}
     * Manova FAQ (an'ity admin ity ihany)
     */
    public function update(Request $request, $id)
    {
        $faq = Faq::where('admin_id', $request->user()->id)->findOrFail($id);

        $validator = Validator::make($request->all(), [
            'question'  => 'sometimes|required|string|max:255',
            'answer'    => 'sometimes|required|string',
            'order'     => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        if ($request->has('question'))  $faq->question = $request->question;
        if ($request->has('answer'))    $faq->answer = $request->answer;
        if ($request->has('order'))     $faq->order = $request->order;
        if ($request->has('is_active')) $faq->is_active = $request->is_active;

        $faq->save();

        return response()->json($faq);
    }

    /**
     * DELETE /admin/faqs/{id}
     * Mamafa FAQ (an'ity admin ity ihany)
     */
    public function destroy(Request $request, $id)
    {
        $faq = Faq::where('admin_id', $request->user()->id)->findOrFail($id);
        $faq->delete();

        return response()->json(['message' => 'FAQ supprimée avec succès']);
    }
}