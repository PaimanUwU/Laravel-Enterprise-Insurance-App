<?php

namespace Database\Factories;

use App\Models\Insurer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Insurer>
 */
class InsurerFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('INS???')),
            'name' => fake()->company().' Insurance Berhad',
            'piam_code' => fake()->numerify('PIAM-###'),
            'insurer_type' => fake()->randomElement(['general', 'life', 'takaful_general', 'composite']),
            'contact_person' => fake()->name(),
            'email' => fake()->companyEmail(),
            'phone' => '03-'.fake()->numerify('#### ####'),
            'address' => fake()->address(),
            'is_active' => true,
        ];
    }
}
