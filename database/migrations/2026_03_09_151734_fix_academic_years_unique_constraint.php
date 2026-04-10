<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('academic_years', function (Blueprint $table) {
            // Safe drop ny unique taloha
            $indexes = DB::select("SHOW INDEX FROM academic_years WHERE Key_name = 'academic_years_name_unique'");
            if (count($indexes) > 0) {
                $table->dropUnique('academic_years_name_unique');
            }

            // Safe add composite unique
            $indexes2 = DB::select("SHOW INDEX FROM academic_years WHERE Key_name = 'academic_years_name_admin_unique'");
            if (count($indexes2) === 0) {
                $table->unique(['name', 'admin_id'], 'academic_years_name_admin_unique');
            }
        });
    }

    public function down(): void
    {
        Schema::table('academic_years', function (Blueprint $table) {
            // Safe drop composite unique
            $indexes = DB::select("SHOW INDEX FROM academic_years WHERE Key_name = 'academic_years_name_admin_unique'");
            if (count($indexes) > 0) {
                $table->dropUnique('academic_years_name_admin_unique');
            }
        });
    }
};