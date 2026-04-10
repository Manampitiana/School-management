<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Classes
        Schema::table('classes', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->after('id')->constrained()->onDelete('cascade');
        });

        // Grades
        Schema::table('grades', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->after('id')->constrained()->onDelete('cascade');
        });

        // Schedules
        Schema::table('schedules', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->after('id')->constrained()->onDelete('cascade');
        });

        // Users (students) - nullable satria misy admin/teacher tsy mila taona
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->after('class_id')->constrained()->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('classes', function (Blueprint $table) {
            $table->dropForeign(['academic_year_id']);
            $table->dropColumn('academic_year_id');
            $table->string('academic_year')->nullable();
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->dropForeign(['academic_year_id']);
            $table->dropColumn('academic_year_id');
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropForeign(['academic_year_id']);
            $table->dropColumn('academic_year_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['academic_year_id']);
            $table->dropColumn('academic_year_id');
        });
    }
};
