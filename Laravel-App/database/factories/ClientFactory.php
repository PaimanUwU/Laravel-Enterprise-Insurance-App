<?php

namespace Database\Factories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Client>
 */
class ClientFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('????')),
            'name' => strtoupper(fake()->company()).' SDN BHD',
            'client_type' => fake()->randomElement(['corporate', 'sme']),
            'status' => fake()->randomElement(['new_client', 'existing_client']),
            'parent_client_id' => null,
            'is_group' => false,
            'registration_no' => fake()->numerify('20##01######'),
            'industry' => fake()->randomElement(['Engineering & Aerospace', 'Manufacturing', 'Logistics & Transport', 'Oil & Gas', 'Retail & Trading', 'Financial Services']),
            'person_in_charge' => fake()->name(),
            'alfa_account_manager_id' => null,
            'phone' => '03-'.fake()->numerify('#### ####'),
            'email' => fake()->companyEmail(),
            'address' => fake()->address(),
            'state' => fake()->randomElement(['Selangor', 'Kuala Lumpur', 'Johor', 'Penang', 'Sarawak', 'Sabah']),
            'notes' => null,
        ];
    }
}
