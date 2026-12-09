<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'external_message_id',
    'thread_id',
    'from_name',
    'from_email',
    'to_emails',
    'cc_emails',
    'client_id',
    'stakeholder_id',
    'sender_category',
    'subject',
    'body_preview',
    'body_text',
    'body_html',
    'is_read',
    'is_claim_related',
    'needs_review',
    'attachments_count',
    'attachments_meta',
    'ai_status',
    'ai_summary',
    'ai_suggested_action',
    'received_at',
])]
class EmailInboxMessage extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'to_emails' => 'array',
            'cc_emails' => 'array',
            'is_read' => 'boolean',
            'is_claim_related' => 'boolean',
            'needs_review' => 'boolean',
            'attachments_count' => 'integer',
            'attachments_meta' => 'array',
            'ai_suggested_action' => 'array',
            'received_at' => 'datetime',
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
     * @return BelongsTo<Stakeholder, $this>
     */
    public function stakeholder(): BelongsTo
    {
        return $this->belongsTo(Stakeholder::class);
    }
}
