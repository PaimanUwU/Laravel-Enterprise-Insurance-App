<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\EbScheme;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<EbScheme>
 */
class EbSchemeFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = fake()->dateTimeBetween('-8 months', '-1 month');
        $end = (clone $start)->modify('+1 year -1 day');

        return [
            'client_id' => Client::factory(),
            'policy_id' => null,
            'insurer_id' => null,
            'scheme_code' => strtoupper(fake()->unique()->bothify('EB-####')),
            'name' => 'Group Hospitalisation & Surgical (GHS)',
            'scheme_type' => fake()->randomElement(['ghs', 'gtl', 'gpa', 'outpatient']),
            'policy_number' => strtoupper(fake()->bothify('GHS-2026-####')),
            'period_start' => $start->format('Y-m-d'),
            'period_end' => $end->format('Y-m-d'),
            'annual_premium' => fake()->randomFloat(2, 18000, 180000),
            'status' => 'active',
            'notes' => null,
        ];
    }
}
