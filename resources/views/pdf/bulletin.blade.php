<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
body { font-family: DejaVu Sans, sans-serif; font-size: 12px; }
.cachet { position: absolute; bottom: 100px; right: 60px; opacity: 0.85; }
.footer { position: absolute; bottom: 20px; width: 100%; text-align: center; font-size: 10px; color: #777; }
</style>
</head>
<body>

<h2 style="text-align:center;">BULLETIN DE NOTES</h2>

<p><strong>Élève :</strong> {{ $bulletin->student->name }}</p>
<p><strong>Classe :</strong> {{ $bulletin->student->classe->name }}</p>
<p><strong>Trimestre :</strong> {{ $bulletin->term }}</p>

<hr>

<p><strong>Moyenne générale :</strong> {{ $bulletin->general_avg }}/20</p>

<!-- Cachet image -->
<div class="cachet">
    <img src="{{ public_path('storage/cachet.png') }}" width="150">
</div>

<!-- QR Code -->
<div style="margin-top:30px;">
    <img src="data:image/png;base64,{{ $qr }}">
    <p style="font-size:10px;">Vérification: {{ $verifyUrl }}</p>
</div>

<div class="footer">
    Document officiel - Code: {{ $bulletin->verification_code }}
</div>

</body>
</html>