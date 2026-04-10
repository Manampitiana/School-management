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
        $tables = [
            'users',          // students, teachers, parents
            'classes',
            'subjects',
            'schedules',
            'grades',
            'absences',
            'fees',
            'fee_installments',
            'payments',
            'academic_years',
            // 'settings',       // raha misy
        ];

        foreach ($tables as $table) {
            if (Schema::hasTable($table) && !Schema::hasColumn($table, 'admin_id')) {
                Schema::table($table, function (Blueprint $table) {
                    $table->unsignedBigInteger('admin_id')->nullable()->after('id');
                    $table->index('admin_id');
                });
            }
        }
    }

    public function down(): void
    {
        $tables = [
            'users',
            'classes',
            'subjects',
            'schedules',
            'grades',
            'absences',
            'fees',
            'fee_installments',
            'payments',
            'academic_years'
        ];
        foreach ($tables as $table) {
            if (Schema::hasTable($table) && Schema::hasColumn($table, 'admin_id')) {
                Schema::table($table, function (Blueprint $t) {
                    $t->dropColumn('admin_id');
                });
            }
        }
    }
};
