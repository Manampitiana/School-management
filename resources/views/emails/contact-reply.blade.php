
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réponse à votre message</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f4f6; font-family: 'Segoe UI', Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6; padding: 40px 0;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.05); max-width:100%;">

                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #4f46e5, #7c3aed);
                                   padding: 32px 40px; text-align:center;">
                            <h1 style="margin:0; color:#ffffff; font-size:24px; font-weight:700;">
                                ✉️ Réponse à votre message
                            </h1>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px;">

                            <!-- Salutation -->
                            <p style="margin:0 0 16px; font-size:16px; color:#111827;">
                                Bonjour <strong>{{ $name }}</strong>,
                            </p>
                            <p style="margin:0 0 24px; font-size:15px; color:#374151; line-height:1.6;">
                                Merci de nous avoir contactés. Voici notre réponse à votre message :
                            </p>

                            <!-- Réponse -->
                            <div style="background:#f0fdf4; border-left:4px solid #22c55e;
                                        border-radius:0 8px 8px 0; padding:20px 24px; margin-bottom:28px;">
                                <p style="margin:0 0 8px; font-size:12px; font-weight:600;
                                          color:#16a34a; text-transform:uppercase; letter-spacing:0.5px;">
                                    Notre réponse
                                </p>
                                <p style="margin:0; font-size:15px; color:#166534; line-height:1.7;">
                                    {{ $replyMessage }}
                                </p>
                            </div>

                            <!-- Message original -->
                            <p style="margin:0 0 10px; font-size:13px; color:#9ca3af; font-weight:600;
                                      text-transform:uppercase; letter-spacing:0.5px;">
                                Votre message original
                            </p>
                            <div style="background:#f9fafb; border:1px solid #e5e7eb;
                                        border-radius:8px; padding:16px 20px; margin-bottom:32px;">
                                <p style="margin:0; font-size:14px; color:#6b7280; line-height:1.6;">
                                    {{ $originalMessage }}
                                </p>
                            </div>

                            <!-- Signature -->
                            <p style="margin:0; font-size:15px; color:#374151; line-height:1.6;">
                                Cordialement,<br>
                                <strong style="color:#4f46e5;">L'équipe de support</strong>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background:#f9fafb; border-top:1px solid #e5e7eb;
                                   padding:20px 40px; text-align:center;">
                            <p style="margin:0; font-size:12px; color:#9ca3af;">
                                Cet email est une réponse automatique. Merci de ne pas y répondre directement.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>

</body>
</html>
