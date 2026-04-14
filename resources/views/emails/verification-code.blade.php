<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Code de vérification</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0"
          style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.05);max-width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">
                🏫 {{ $schoolName }}
              </h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">
                Vérification de votre adresse email
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 16px;font-size:15px;color:#374151;">
                Bonjour,<br><br>
                Voici votre code de vérification à 6 chiffres :
              </p>

              <!-- Code -->
              <div style="text-align:center;margin:32px 0;">
                <div style="display:inline-block;background:#f0f0ff;border:2px dashed #4f46e5;
                            border-radius:12px;padding:20px 40px;">
                  <span style="font-size:42px;font-weight:800;letter-spacing:12px;color:#4f46e5;">
                    {{ $code }}
                  </span>
                </div>
              </div>

              <p style="margin:0 0 8px;font-size:14px;color:#6b7280;text-align:center;">
                ⏱ Ce code expire dans <strong>10 minutes</strong>.
              </p>
              <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">
                Si vous n'avez pas créé de compte, ignorez cet email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:20px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">
                Cet email est automatique, merci de ne pas y répondre.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>