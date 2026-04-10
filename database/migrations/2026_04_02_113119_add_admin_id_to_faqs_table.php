<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
     public function up()
    {
        Schema::table('faqs', function (Blueprint $table) {
            // Manampy ny tsanganana admin_id
            $table->foreignId('admin_id')
                  ->after('id') // aiza no tianao hametrahana azy (afaka esorina ny ->after())
                  ->constrained('users')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::table('faqs', function (Blueprint $table) {
            // Manala ny foreign key aloha
            $table->dropForeign(['admin_id']);
            $table->dropColumn('admin_id');
        });
    }
};
