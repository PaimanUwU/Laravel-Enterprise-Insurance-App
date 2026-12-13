<?php

namespace Database\Factories;

use App\Models\Stakeholder;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Stakeholder>
 */
class StakeholderFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'type' => fake()->randomElement(['client', 'broker', 'insurer', 'internal']),
            'code' => strtoupper(fake()->unique()->lexify('STK???')),
            'name' => strtoupper(fake()->company()),
            'client_id' => null,
            'insurer_id' => null,
            'source_label' => null,
            'contact_person' => fake()->name(),
            'email_addresses' => fake()->safeEmail(),
            'phone' => '03-'.fake()->numerify('#### ####'),
            'address' => fake()->address(),
            'notes' => null,
            'is_active' => true,
        ];
    }
}
