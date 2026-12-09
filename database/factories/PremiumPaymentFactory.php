<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Policy;
use App\Models\PremiumPayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PremiumPayment>
 */
class PremiumPaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'policy_id' => Policy::factory(),
            'client_id' => Client::factory(),
            'reference_no' => strtoupper(fake()->unique()->bothify('PAY-2026-####')),
            'payment_date' => fake()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'amount' => fake()->randomFloat(2, 1500, 45000),
            'payment_method' => fake()->randomElement(['bank_transfer', 'fpx', 'cheque', 'jompay']),
            'insurer_receipt_no' => strtoupper(fake()->bothify('OR-######')),
            'status' => 'verified',
            'notes' => null,
            'recorded_by' => null,
        ];
    }
}
