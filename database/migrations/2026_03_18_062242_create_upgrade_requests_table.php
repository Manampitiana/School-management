<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('upgrade_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade'); // admin école
            $table->foreignId('plan_id')->constrained('plans')->onDelete('cascade'); // plan demandé
            $table->enum('method', ['mvola', 'orange', 'virement', 'cheque']);
            $table->string('reference')->nullable();        // numéro transaction MVola/Orange
            $table->string('phone')->nullable();            // numéro qui a envoyé
            $table->decimal('amount', 10, 2);               // montant payé
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('note')->nullable();               // note admin école
            $table->text('admin_note')->nullable();         // note superadmin
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('upgrade_requests');
    }
};