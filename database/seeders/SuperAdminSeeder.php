<?php
// ── database/seeders/SuperAdminSeeder.php ────────────────────────────────────
// php artisan db:seed --class=SuperAdminSeeder

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'superadmin@schoolsaas.mg'],
            [
                'name'     => 'Super Admin',
                'email'    => 'superadmin@schoolsaas.mg',
                'password' => Hash::make('superadmin123'),
                'role'     => 'superadmin',
                'admin_id' => null,
            ]
        );

        $this->command->info('Super Admin créé : superadmin@schoolsaas.mg / superadmin123');
    }
}