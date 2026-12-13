<?php

namespace Database\Factories;

use App\Models\Asset;
use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Asset>
 */
class AssetFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $recorded = fake()->randomFloat(2, 50000, 5000000);

        return [
            'client_id' => Client::factory(),
            'policy_id' => null,
            'asset_code' => strtoupper(fake()->unique()->bothify('AST-####')),
            'name' => fake()->words(3, true),
            'asset_type' => fake()->randomElement(['building', 'machinery_plant', 'office_equipment', 'motor_vehicle', 'inventory_stock', 'it_electronics']),
            'location' => fake()->city().', Selangor',
            'recorded_value' => $recorded,
            'insured_value' => $recorded,
            'coverage_status' => 'insured',
            'review_status' => 'reviewed',
            'acquisition_date' => fake()->dateTimeBetween('-5 years', '-3 months')->format('Y-m-d'),
            'last_reviewed_at' => now()->subDays(14),
            'notes' => null,
        ];
    }
}
