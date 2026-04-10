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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('fee_installment_id')->nullable()
                  ->constrained('fee_installments')->nullOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('received_by')->nullable()
                  ->constrained('users')->nullOnDelete();    // admin qui a validé

            $table->decimal('amount', 12, 2);
            $table->enum('method', ['cash','momo','bank','cheque','autre'])
                  ->default('cash');
            $table->enum('status', ['pending','paid','partial','cancelled'])
                  ->default('paid');

            // Référence unique lisible (PAY-2026-000001)
            $table->string('reference')->unique()->nullable();
            $table->string('transaction_id')->nullable();    // pour MoMo/bank
            $table->text('notes')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'academic_year_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
