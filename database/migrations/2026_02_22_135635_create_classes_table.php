<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('classes', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // ohatra: "CM2", "6ème A", etc.
            $table->string('level')->nullable(); // ambaratonga: "Primaire", "Collège", etc.
            
            $table->foreignId('teacher_id')->nullable()->constrained('users')->onDelete('set null'); // mpampianatra fototra (tsy voatery)
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */ 
    public function down(): void
    {
        Schema::dropIfExists('classes');
    }
};
