<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Bienvenue</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0"
          style="background:#fff;border-radius:12px;overflow:hidden;
                 box-shadow:0 4px 6px rgba(0,0,0,0.05);max-width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);
                       padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">
                🏫 {{ $schoolName }}
              </h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">
                Bienvenue sur votre espace scolaire
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 16px;font-size:15px;color:#374151;">
                Bonjour <strong>{{ $userName }}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.6;">
                Votre compte
                <strong>
                  @switch($role)
                    @case('teacher') Enseignant @break
                    @case('student') Élève @break
                    @case('parent') Parent @break
                    @default {{ $role }}
                  @endswitch
                </strong>
                a été créé avec succès. Voici vos identifiants :
              </p>

              <!-- Credentials -->
              <div style="background:#f8fafc;border:1px solid #e2e8f0;
                          border-radius:10px;padding:24px;margin-bottom:28px;">

                <div style="margin-bottom:16px;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:700;
                             color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">
                    Adresse email
                  </p>
                  <p style="margin:0;font-size:15px;color:#1e293b;font-weight:600;">
                    {{ $userEmail }}
                  </p>
                </div>

                <div>
                  <p style="margin:0 0 4px;font-size:11px;font-weight:700;
                             color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">
                    Mot de passe
                  </p>
                  <p style="margin:0;font-size:22px;font-weight:800;
                             letter-spacing:4px;color:#4f46e5;
                             background:#eff6ff;padding:10px 16px;
                             border-radius:8px;display:inline-block;">
                    {{ $plainPassword }}
                  </p>
                </div>
              </div>

              <!-- CTA -->
              <div style="text-align:center;margin-bottom:28px;">
                <a href="{{ $loginUrl }}"
                   style="display:inline-block;background:#4f46e5;color:#fff;
                          font-size:15px;font-weight:600;padding:14px 32px;
                          border-radius:8px;text-decoration:none;
                          box-shadow:0 4px 12px rgba(79,70,229,0.35);">
                  Se connecter →
                </a>
              </div>

              <p style="margin:0;font-size:13px;color:#f59e0b;
                         background:#fffbeb;border:1px solid #fde68a;
                         border-radius:8px;padding:12px 16px;line-height:1.6;">
                ⚠️ Pour votre sécurité, veuillez changer votre mot de passe
                après votre première connexion.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #e5e7eb;
                       padding:20px 40px;text-align:center;">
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