<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'eb_scheme_id',
    'eb_member_id',
    'client_id',
    'claim_no',
    'claim_type',
    'admission_date',
    'discharge_date',
    'hospital_clinic',
    'diagnosis',
    'claimed_amount',
    'approved_amount',
    'paid_amount',
    'status',
    'awaiting_alfa_action',
    'submitted_at',
    'settled_at',
    'remarks',
])]
class EbClaim extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'admission_date' => 'date',
            'discharge_date' => 'date',
            'claimed_amount' => 'decimal:2',
            'approved_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'awaiting_alfa_action' => 'boolean',
            'submitted_at' => 'datetime',
            'settled_at' => 'datetime',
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
     * @return BelongsTo<EbMember, $this>
     */
    public function member(): BelongsTo
    {
        return $this->belongsTo(EbMember::class, 'eb_member_id');
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }
}
