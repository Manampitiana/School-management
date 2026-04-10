<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Plan;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        Plan::truncate();

        Plan::insert([
            [
                'name'         => 'Starter',
                'slug'         => 'starter',
                'price'        => 0,
                'currency'     => 'MGA',
                'period'       => null,
                'is_free'      => true,
                'is_contact'   => false,
                'highlighted'  => false,
                'max_students' => 50,
                'max_classes'  => 1,
                'features'     => json_encode(["Jusqu'à 50 élèves", "1 classe", "Gestion des notes", "Support email"]),
                'sort_order'   => 1,
                'active'       => true,
                'created_at'   => now(), 'updated_at' => now(),
            ],
            [
                'name'         => 'Établissement',
                'slug'         => 'etablissement',
                'price'        => 49000,
                'currency'     => 'MGA',
                'period'       => 'mois',
                'is_free'      => false,
                'is_contact'   => false,
                'highlighted'  => true,
                'max_students' => null,
                'max_classes'  => null,
                'features'     => json_encode(["Élèves illimités", "Classes illimitées", "Finance & paiements", "Bulletins PDF", "Support prioritaire", "Export CSV"]),
                'sort_order'   => 2,
                'active'       => true,
                'created_at'   => now(), 'updated_at' => now(),
            ],
            [
                'name'         => 'Réseau',
                'slug'         => 'reseau',
                'price'        => 0,
                'currency'     => 'MGA',
                'period'       => null,
                'is_free'      => false,
                'is_contact'   => true,
                'highlighted'  => false,
                'max_students' => null,
                'max_classes'  => null,
                'features'     => json_encode(["Multi-établissements", "API dédiée", "Formation incluse", "SLA garanti", "Support dédié"]),
                'sort_order'   => 3,
                'active'       => true,
                'created_at'   => now(), 'updated_at' => now(),
            ],
        ]);
    }
}