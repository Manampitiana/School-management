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
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();

            // Kilasy mifandray
            $table->foreignId('class_id')
                  ->constrained('classes')
                  ->onDelete('cascade');

            // Mpampianatra (nullable — mety tsy voatendry mbola)
            $table->foreignId('teacher_id')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            // Matière (text simple — tsy mila subjects table)
            $table->string('subject');

            // Andro (Lundi, Mardi, ...)
            $table->enum('day', [
                'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'
            ]);

            // Heure
            $table->time('start_time');
            $table->time('end_time');

            // Salle (optional)
            $table->string('room')->nullable();

            // Loko ho an'ny UI (optional)
            $table->string('color')->nullable();

            // Note / description (optional)
            $table->text('description')->nullable();

            $table->timestamps();

            // Index — hahaingana ny query
            $table->index(['class_id', 'day']);
            $table->index('teacher_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};
