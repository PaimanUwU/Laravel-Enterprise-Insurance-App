<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'eb_scheme_id',
    'eb_member_id',
    'client_id',
    'request_no',
    'request_type',
    'subject',
    'description',
    'priority',
    'status',
    'awaiting_alfa_action',
    'requested_by',
    'assigned_to',
    'resolved_at',
])]
class EbRequest extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'awaiting_alfa_action' => 'boolean',
            'resolved_at' => 'datetime',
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

    /**
     * @return BelongsTo<User, $this>
     */
    public function requestedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
