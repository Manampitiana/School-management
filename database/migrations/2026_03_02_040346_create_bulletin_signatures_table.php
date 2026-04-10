<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bulletin_signatures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('academic_year_id')->constrained('academic_years')->onDelete('cascade');
            $table->string('term', 2);               // T1, T2, T3
            $table->string('signature_hash', 64)->unique(); // SHA-256
            $table->decimal('general_avg', 5, 2)->nullable();
            $table->integer('rank')->nullable();
            $table->string('appreciation', 50)->nullable();
            $table->boolean('is_validated')->default(false);
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('validated_at')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'academic_year_id', 'term']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bulletin_signatures');
    }
};