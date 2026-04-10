<?php

// app/Http/Controllers/Api/ContactController.php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function index(Request $request)
    {
        $adminId = $request->user()->id;

        $contacts = Contact::where('admin_id', $adminId)
            ->latest()
            ->get();

        return response()->json($contacts);
    }
    public function store(Request $request)
    {
        $validated = $request->validate([
            'admin_id' => 'required|exists:users,id',
            'name'    => 'required|string|max:255',
            'email'   => 'required|email|max:255',
            'message' => 'required|string',
        ]);

        // Tehirizina ao anaty DB
        $contact = Contact::create([
            'admin_id' => $validated['admin_id'],
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'message'  => $validated['message'],
            'is_read'  => false
        ]);

        // Raha tiana handefa mailaka koa (ohatra any amin'ny admin)
        // Mail::to('admin@ecole.mg')->send(new ContactMessageMail($validated));

        return response()->json([
            'message' => 'Message envoyé avec succès',
            'data'    => $contact
        ], 201);
    }
}
