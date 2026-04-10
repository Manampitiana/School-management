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
        Schema::create('grades', function (Blueprint $table) {
            $table->id();

            $table->foreignId('student_id')
                  ->constrained('users')
                  ->onDelete('cascade');

            $table->foreignId('class_id')
                  ->constrained('classes')
                  ->onDelete('cascade');

            $table->foreignId('teacher_id')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            $table->string('subject');
            $table->string('title');          // "Devoir 1", "Composition T1"
            $table->enum('type', ['Devoir', 'Examen', 'Interro', 'Oral', 'TP'])
                  ->default('Devoir');

            $table->decimal('score',     5, 2);
            $table->decimal('max_score', 5, 2)->default(20);
            $table->decimal('coefficient', 4, 2)->default(1);

            $table->enum('term', ['T1', 'T2', 'T3']);
            $table->date('date');
            $table->text('comment')->nullable();

            $table->timestamps();

            $table->index(['student_id', 'term']);
            $table->index(['class_id',   'subject']);
            $table->index('teacher_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('grades');
    }
};
