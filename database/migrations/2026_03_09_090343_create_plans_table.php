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
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');                    // Starter, Établissement, Réseau
            $table->string('slug')->unique();          // starter, etablissement, reseau
            $table->decimal('price', 10, 2)->default(0);
            $table->string('currency')->default('MGA');
            $table->string('period')->nullable();      // mois, an, null=gratuit/devis
            $table->boolean('is_free')->default(false);
            $table->boolean('is_contact')->default(false); // "Sur devis"
            $table->boolean('highlighted')->default(false);
            $table->integer('max_students')->nullable(); // null = illimité
            $table->integer('max_classes')->nullable();
            $table->json('features');                  // ["Élèves illimités", ...]
            $table->boolean('active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};
