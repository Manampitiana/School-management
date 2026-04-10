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
        Schema::table('classes', function (Blueprint $table) {
            $table->string('room')->nullable()->after('level');
            $table->string('year')->nullable()->after('room');
            $table->string('teacher_subject')->nullable()->after('teacher_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
        if (Schema::hasColumn('classes', 'room'))            $table->dropColumn('room');
        if (Schema::hasColumn('classes', 'year'))            $table->dropColumn('year');
        if (Schema::hasColumn('classes', 'teacher_subject')) $table->dropColumn('teacher_subject');
    });
    }
};
