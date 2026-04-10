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
        Schema::create('subjects', function (Blueprint $table) {
             $table->id();
            $table->string('name'); // ohatra: "Mathématiques", "Français", "Histoire"
            $table->string('code')->unique()->nullable(); // "MATH01", "FR02"
            $table->text('description')->nullable();
            $table->integer('coefficient')->default(1); // lanjan'ny taranja
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
