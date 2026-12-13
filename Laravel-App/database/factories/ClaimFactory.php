<?php

namespace Database\Factories;

use App\Models\Claim;
use App\Models\Client;
use App\Models\Policy;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Claim>
 */
class ClaimFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $incident = fake()->dateTimeBetween('-4 months', '-5 days');
        $notified = (clone $incident)->modify('+2 days');

        return [
            'client_id' => Client::factory(),
            'policy_id' => Policy::factory(),
            'insurer_id' => null,
            'claim_ref' => strtoupper(fake()->unique()->bothify('CLM-2026-####')),
            'insurer_claim_no' => strtoupper(fake()->bothify('INS-CLM-#####')),
            'incident_date' => $incident->format('Y-m-d'),
            'notified_date' => $notified->format('Y-m-d'),
            'loss_location' => fake()->city().', Selangor',
            'description' => fake()->sentence(10),
            'claimant_name' => fake()->company(),
            'adjuster_name' => fake()->name(),
            'adjuster_contact' => '01'.fake()->numerify('#-### ####'),
            'claimed_amount' => fake()->randomFloat(2, 5000, 150000),
            'offer_amount' => 0,
            'settled_amount' => 0,
            'excess_amount' => 2500.00,
            'status' => fake()->randomElement(['notified', 'documents_pending', 'under_assessment', 'offer_received', 'settled', 'rejected']),
            'is_closed' => false,
            'next_follow_up_date' => fake()->dateTimeBetween('+1 day', '+14 days')->format('Y-m-d'),
            'settled_date' => null,
            'remarks' => null,
            'assigned_to' => null,
        ];
    }
}
