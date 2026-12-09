<?php

namespace App\Models;

use Database\Factories\EbSchemeFactory;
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
    'scheme_code',
    'name',
    'scheme_type',
    'policy_number',
    'period_start',
    'period_end',
    'annual_premium',
    'status',
    'notes',
])]
class EbScheme extends Model
{
    /** @use HasFactory<EbSchemeFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end' => 'date',
            'annual_premium' => 'decimal:2',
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
     * @return HasMany<EbMember, $this>
     */
    public function members(): HasMany
    {
        return $this->hasMany(EbMember::class);
    }

    /**
     * @return HasMany<EbMovement, $this>
     */
    public function movements(): HasMany
    {
        return $this->hasMany(EbMovement::class);
    }

    /**
     * @return HasMany<EbClaim, $this>
     */
    public function claims(): HasMany
    {
        return $this->hasMany(EbClaim::class);
    }

    /**
     * @return HasMany<EbRequest, $this>
     */
    public function requests(): HasMany
    {
        return $this->hasMany(EbRequest::class);
    }

    /**
     * @return HasMany<EbBilling, $this>
     */
    public function billings(): HasMany
    {
        return $this->hasMany(EbBilling::class);
    }

    /**
     * @return MorphMany<Document, $this>
     */
    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }
}
