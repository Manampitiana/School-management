<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    // GET /contacts — Admin mijery messages
    public function index(Request $request)
    {
        $adminId = $request->user()->id;

        $contacts = Contact::where('admin_id', $adminId)
            ->orderByRaw('is_read ASC')   // Non lus aloha
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($contacts);
    }

    // POST /contacts — Public mampiditra message (tsy mila auth)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'admin_id' => 'required|exists:users,id',
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|max:255',
            'message'  => 'required|string',
        ]);

        $contact = Contact::create([
            'admin_id' => $validated['admin_id'],
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'message'  => $validated['message'],
            'is_read'  => false,
        ]);

        return response()->json([
            'message' => 'Message envoyé avec succès',
            'data'    => $contact,
        ], 201);
    }

    // PATCH /contacts/{id}/mark-read
    public function markRead(Request $request, $id)
    {
        $contact = Contact::where('admin_id', $request->user()->id)
            ->findOrFail($id);

        $contact->update(['is_read' => true]);

        return response()->json([
            'message' => 'Marqué comme lu',
            'contact' => $contact,
        ]);
    }

    // POST /contacts/{id}/reply
    public function reply(Request $request, $id)
    {
        $request->validate(['message' => 'required|string']);

        $contact = Contact::where('admin_id', $request->user()->id)
            ->findOrFail($id);

        // ── Envoyer email ──────────────────────────────────────────────
        try {
            Mail::send('emails.contact-reply', [
                'name'          => $contact->name,
                'replyMessage'  => $request->message,
                'originalMessage' => $contact->message,
            ], function ($mail) use ($contact) {
                $mail->to($contact->email, $contact->name)
                     ->subject('Réponse à votre message');
            });
        } catch (\Exception $e) {
            // Log l'erreur mais ne bloque pas la sauvegarde
            \Log::error('Mail failed: ' . $e->getMessage());
        }

        $contact->update([
            'is_read'         => true,
            'replied_message' => $request->message,
            'replied_at'      => now(),
        ]);

        return response()->json([
            'message' => 'Réponse envoyée avec succès',
            'contact' => $contact,
        ]);
    }

    // DELETE /contacts/{id}
    public function destroy(Request $request, $id)
    {
        $contact = Contact::where('admin_id', $request->user()->id)
            ->findOrFail($id);

        $contact->delete();

        return response()->json(['message' => 'Message supprimé avec succès']);
    }

    public function unreadCount(Request $request)
    {
        $count = Contact::where('admin_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['count' => $count]);
    }
}