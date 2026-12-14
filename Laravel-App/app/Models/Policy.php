<?php

namespace App\Models;

use Database\Factories\PolicyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'client_id',
    'insurer_id',
    'account_manager_id',
    'policy_number',
    'insurance_class',
    'piam_code',
    'is_eb_policy',
    'status',
    'inception_date',
    'expiry_date',
    'sum_insured',
    'annual_premium',
    'sst_amount',
    'stamp_duty',
    'total_payable',
    'commission_rate',
    'commission_amount',
    'excess_details',
    'location_risk',
    'latitude',
    'longitude',
    'payment_term_type',
    'payment_term_days',
    'payment_due_date',
    'payment_status',
    'paid_amount',
    'auto_reminder_enabled',
    'reminder_status',
    'last_reminded_at',
    'notes',
])]
class Policy extends Model
{
    /** @use HasFactory<PolicyFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_eb_policy' => 'boolean',
            'inception_date' => 'date',
            'expiry_date' => 'date',
            'sum_insured' => 'decimal:2',
            'annual_premium' => 'decimal:2',
            'sst_amount' => 'decimal:2',
            'stamp_duty' => 'decimal:2',
            'total_payable' => 'decimal:2',
            'commission_rate' => 'decimal:2',
            'commission_amount' => 'decimal:2',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'payment_term_days' => 'integer',
            'payment_due_date' => 'date',
            'paid_amount' => 'decimal:2',
            'auto_reminder_enabled' => 'boolean',
            'last_reminded_at' => 'datetime',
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
     * @return BelongsTo<Insurer, $this>
     */
    public function insurer(): BelongsTo
    {
        return $this->belongsTo(Insurer::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function accountManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'account_manager_id');
    }

    /**
     * @return HasMany<PolicySocItem, $this>
     */
    public function socItems(): HasMany
    {
        return $this->hasMany(PolicySocItem::class);
    }

    /**
     * @return HasMany<PremiumPayment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(PremiumPayment::class);
    }

    /**
     * @return HasMany<Claim, $this>
     */
    public function claims(): HasMany
    {
        return $this->hasMany(Claim::class);
    }

    /**
     * @return HasMany<Asset, $this>
     */
    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    }

    /**
     * @return HasMany<Risk, $this>
     */
    public function risks(): HasMany
    {
        return $this->hasMany(Risk::class);
    }

    /**
     * @return HasMany<EbScheme, $this>
     */
    public function ebSchemes(): HasMany
    {
        return $this->hasMany(EbScheme::class);
    }

    /**
     * @return MorphMany<Document, $this>
     */
    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }
}
