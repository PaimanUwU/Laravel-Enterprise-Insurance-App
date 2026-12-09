<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'client_id',
    'policy_id',
    'recipient_email',
    'subject',
    'body',
    'email_type',
    'is_automatic',
    'status',
    'sent_by_user_id',
    'sent_by_name',
    'sent_at',
    'replied_at',
    'bounced_at',
    'bounce_reason',
])]
class ClientEmail extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_automatic' => 'boolean',
            'sent_at' => 'datetime',
            'replied_at' => 'datetime',
            'bounced_at' => 'datetime',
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
     * @return BelongsTo<Policy, $this>
     */
    public function policy(): BelongsTo
    {
        return $this->belongsTo(Policy::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function sentBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sent_by_user_id');
    }
}
