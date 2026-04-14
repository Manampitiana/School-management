<?php
// app/Mail/WelcomeMail.php
namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $userName,
        public string $userEmail,
        public string $plainPassword,
        public string $role,
        public string $schoolName,
        public string $loginUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Bienvenue — Vos identifiants de connexion');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.welcome', with: [
            'userName'      => $this->userName,
            'userEmail'     => $this->userEmail,
            'plainPassword' => $this->plainPassword,
            'role'          => $this->role,
            'schoolName'    => $this->schoolName,
            'loginUrl'      => $this->loginUrl,
        ]);
    }
}