<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'eb_scheme_id',
    'client_id',
    'invoice_no',
    'billing_type',
    'billing_date',
    'due_date',
    'amount',
    'paid_amount',
    'status',
    'notes',
])]
class EbBilling extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'billing_date' => 'date',
            'due_date' => 'date',
            'amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<EbScheme, $this>
     */
    public function scheme(): BelongsTo
    {
        return $this->belongsTo(EbScheme::class, 'eb_scheme_id');
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }
}
