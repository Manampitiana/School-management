<?php
// app/Mail/VerificationCodeMail.php
namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $code,
        public string $schoolName
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Code de vérification — ' . $this->schoolName);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.verification-code', with: [
            'code'       => $this->code,
            'schoolName' => $this->schoolName,
        ]);
    }
}