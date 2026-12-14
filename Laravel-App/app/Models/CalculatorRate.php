<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'calculator_type',
    'rate_category',
    'code',
    'name',
    'description',
    'covers',
    'rate_percent',
    'fixed_amount',
    'is_recommended',
    'is_active',
    'sort_order',
])]
class CalculatorRate extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rate_percent' => 'decimal:5',
            'fixed_amount' => 'decimal:2',
            'is_recommended' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
