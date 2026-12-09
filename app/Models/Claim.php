<?php

namespace App\Models;

use Database\Factories\ClaimFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'client_id',
    'policy_id',
    'insurer_id',
    'claim_ref',
    'insurer_claim_no',
    'incident_date',
    'notified_date',
    'loss_location',
    'description',
    'claimant_name',
    'adjuster_name',
    'adjuster_contact',
    'claimed_amount',
    'offer_amount',
    'settled_amount',
    'excess_amount',
    'status',
    'is_closed',
    'next_follow_up_date',
    'settled_date',
    'remarks',
    'assigned_to',
])]
class Claim extends Model
{
    /** @use HasFactory<ClaimFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'incident_date' => 'date',
            'notified_date' => 'date',
            'claimed_amount' => 'decimal:2',
            'offer_amount' => 'decimal:2',
            'settled_amount' => 'decimal:2',
            'excess_amount' => 'decimal:2',
            'is_closed' => 'boolean',
            'next_follow_up_date' => 'date',
            'settled_date' => 'date',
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
     * @return BelongsTo<Insurer, $this>
     */
    public function insurer(): BelongsTo
    {
        return $this->belongsTo(Insurer::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * @return HasMany<ClaimFollowUp, $this>
     */
    public function followUps(): HasMany
    {
        return $this->hasMany(ClaimFollowUp::class);
    }

    /**
     * @return MorphMany<Document, $this>
     */
    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }
}
