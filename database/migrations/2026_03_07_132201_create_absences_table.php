<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('absences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('recorded_by')->constrained('users')->onDelete('cascade'); // admin/teacher
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->date('date');
            $table->enum('period', ['matin', 'apres-midi', 'journee', 'heure'])->default('journee');
            $table->time('start_time')->nullable(); // si période = heure
            $table->time('end_time')->nullable();
            $table->boolean('justified')->default(false);
            $table->string('justification')->nullable(); // motif si justifiée
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'date']);
            $table->index(['class_id', 'date']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('absences');
    }
};