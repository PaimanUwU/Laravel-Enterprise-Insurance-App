<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'policy_id',
    'section_name',
    'risk_description',
    'location',
    'sum_insured',
    'rate_percent',
    'premium',
    'excess',
    'piam_code',
    'clauses',
    'sort_order',
])]
class PolicySocItem extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sum_insured' => 'decimal:2',
            'rate_percent' => 'decimal:4',
            'premium' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Policy, $this>
     */
    public function policy(): BelongsTo
    {
        return $this->belongsTo(Policy::class);
    }
}
