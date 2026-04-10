<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->string('key');
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // ← Ampio unique constraint AORIAN'NY create — azo antoka miasa
        Schema::table('settings', function (Blueprint $table) {
            $table->unique(['key', 'admin_id'], 'settings_key_admin_unique');
        });
    }

    public function down(): void {
        Schema::dropIfExists('settings');
    }
};