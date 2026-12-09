<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Insurer;
use App\Models\Policy;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Policy>
 */
class PolicyFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $inception = fake()->dateTimeBetween('-10 months', '-1 month');
        $expiry = (clone $inception)->modify('+1 year -1 day');
        $annualPremium = fake()->randomFloat(2, 2500, 120000);
        $sst = round($annualPremium * 0.08, 2);
        $stampDuty = 10.00;
        $total = round($annualPremium + $sst + $stampDuty, 2);
        $commRate = fake()->randomElement([10.00, 15.00, 20.00]);

        return [
            'client_id' => Client::factory(),
            'insurer_id' => Insurer::factory(),
            'account_manager_id' => null,
            'policy_number' => strtoupper(fake()->unique()->bothify('FPF-########')),
            'insurance_class' => fake()->randomElement([
                'Fire & Allied Perils',
                'All Risks',
                'Public Liability',
                'Workmen\'s Compensation',
                'Motor',
                'Contractors\' All Risk',
                'Consequential Loss',
                'Marine Cargo',
            ]),
            'piam_code' => fake()->numerify('10##'),
            'is_eb_policy' => false,
            'status' => 'active',
            'inception_date' => $inception->format('Y-m-d'),
            'expiry_date' => $expiry->format('Y-m-d'),
            'sum_insured' => fake()->randomFloat(2, 250000, 15000000),
            'annual_premium' => $annualPremium,
            'sst_amount' => $sst,
            'stamp_duty' => $stampDuty,
            'total_payable' => $total,
            'commission_rate' => $commRate,
            'commission_amount' => round($annualPremium * ($commRate / 100), 2),
            'excess_details' => 'RM 2,500 each and every loss',
            'location_risk' => fake()->city().', Selangor',
            'latitude' => fake()->latitude(1.5, 6.0),
            'longitude' => fake()->longitude(100.2, 103.9),
            'payment_term_type' => 'premium_warranty',
            'payment_term_days' => 60,
            'payment_due_date' => (clone $inception)->modify('+60 days')->format('Y-m-d'),
            'payment_status' => 'paid',
            'paid_amount' => $total,
            'auto_reminder_enabled' => true,
            'reminder_status' => 'none',
            'last_reminded_at' => null,
            'notes' => null,
        ];
    }
}
