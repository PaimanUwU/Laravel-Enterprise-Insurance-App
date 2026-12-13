<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\EbMember;
use App\Models\EbScheme;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<EbMember>
 */
class EbMemberFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $nric = fake()->numerify('######-##-####');

        return [
            'eb_scheme_id' => EbScheme::factory(),
            'client_id' => Client::factory(),
            'principal_member_id' => null,
            'employee_id_no' => strtoupper(fake()->bothify('EMP-####')),
            'full_name' => fake()->name(),
            'nric_encrypted' => $nric,
            'nric_last4' => substr($nric, -4),
            'relationship' => 'employee',
            'date_of_birth' => fake()->dateTimeBetween('-55 years', '-21 years')->format('Y-m-d'),
            'gender' => fake()->randomElement(['male', 'female']),
            'plan_category' => fake()->randomElement(['Executive', 'Managerial', 'Staff']),
            'sum_assured' => fake()->randomElement([50000, 100000, 150000, 250000]),
            'effective_date' => fake()->dateTimeBetween('-1 year', '-1 month')->format('Y-m-d'),
            'termination_date' => null,
            'status' => 'active',
            'email' => fake()->safeEmail(),
            'phone' => '01'.fake()->numerify('#-### ####'),
        ];
    }
}
