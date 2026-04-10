@props(['url'])

<table class="header" width="100%" cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td class="header" align="center">
<a href="{{ $url }}" style="display: inline-block; text-decoration: none;">
    <h1 style="
        color: #1a3a5c;
        font-size: 22px;
        font-weight: 900;
        margin: 0;
        letter-spacing: 0.5px;
        font-family: Arial, sans-serif;
    ">
        {{ config('app.name') }}
    </h1>
</a>
</td>
</tr>
</table>