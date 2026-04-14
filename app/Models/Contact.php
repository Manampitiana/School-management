<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    protected $fillable = ['name', 'admin_id', 'email', 'message', 'is_read', 'replied_message', 'replied_at'];
}
