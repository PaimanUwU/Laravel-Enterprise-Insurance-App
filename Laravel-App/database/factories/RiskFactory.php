<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Risk;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Risk>
 */
class RiskFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $likelihood = fake()->numberBetween(1, 5);
        $impact = fake()->numberBetween(1, 5);
        $score = $likelihood * $impact;
        $severity = match (true) {
            $score >= 20 => 'extreme',
            $score >= 10 => 'high',
            $score >= 5 => 'medium',
            default => 'low',
        };

        return [
            'client_id' => Client::factory(),
            'policy_id' => null,
            'risk_code' => strtoupper(fake()->unique()->bothify('RSK-####')),
            'title' => fake()->sentence(5),
            'description' => fake()->paragraph(),
            'category' => fake()->randomElement(['Property & Fire', 'Operational', 'Liability', 'Cyber & Data', 'People / HSE', 'Regulatory / Compliance', 'Supply Chain']),
            'likelihood' => $likelihood,
            'impact' => $impact,
            'risk_score' => $score,
            'severity' => $severity,
            'residual_likelihood' => max(1, $likelihood - 1),
            'residual_impact' => max(1, $impact - 1),
            'residual_score' => max(1, $likelihood - 1) * max(1, $impact - 1),
            'risk_owner' => fake()->name(),
            'existing_controls' => fake()->sentence(),
            'mitigation_plan' => fake()->sentence(),
            'status' => fake()->randomElement(['open', 'mitigating', 'monitoring']),
            'review_date' => fake()->dateTimeBetween('+1 month', '+6 months')->format('Y-m-d'),
            'closed_at' => null,
        ];
    }
}
