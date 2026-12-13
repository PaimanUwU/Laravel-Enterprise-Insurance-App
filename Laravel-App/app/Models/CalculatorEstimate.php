<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'client_id',
    'user_id',
    'calculator_type',
    'property_type',
    'cover_building',
    'cover_contents',
    'building_sum_insured',
    'contents_sum_insured',
    'contents_location',
    'fine_tune_options',
    'selected_perils',
    'base_premium',
    'perils_premium',
    'sst_amount',
    'stamp_duty',
    'total_estimated_premium',
])]
class CalculatorEstimate extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'cover_building' => 'boolean',
            'cover_contents' => 'boolean',
            'building_sum_insured' => 'decimal:2',
            'contents_sum_insured' => 'decimal:2',
            'fine_tune_options' => 'array',
            'selected_perils' => 'array',
            'base_premium' => 'decimal:2',
            'perils_premium' => 'decimal:2',
            'sst_amount' => 'decimal:2',
            'stamp_duty' => 'decimal:2',
            'total_estimated_premium' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
