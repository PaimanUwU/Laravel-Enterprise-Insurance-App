<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'client_id',
    'subject_name',
    'subject_email',
    'subject_nric_encrypted',
    'subject_nric_masked',
    'consent_type',
    'legal_basis',
    'purpose',
    'status',
    'consented_at',
    'withdrawn_at',
    'withdrawal_reason',
    'retention_until',
    'recorded_by',
])]
#[Hidden(['subject_nric_encrypted'])]
class PdpaConsent extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'subject_nric_encrypted' => 'encrypted',
            'consented_at' => 'datetime',
            'withdrawn_at' => 'datetime',
            'retention_until' => 'date',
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
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
