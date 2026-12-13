<?php

namespace App\Models;

use Database\Factories\ClientFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'code',
    'name',
    'client_type',
    'status',
    'parent_client_id',
    'is_group',
    'registration_no',
    'industry',
    'person_in_charge',
    'alfa_account_manager_id',
    'phone',
    'email',
    'address',
    'state',
    'notes',
])]
class Client extends Model
{
    /** @use HasFactory<ClientFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_group' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function parentClient(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'parent_client_id');
    }

    /**
     * @return HasMany<Client, $this>
     */
    public function subsidiaries(): HasMany
    {
        return $this->hasMany(Client::class, 'parent_client_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function accountManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'alfa_account_manager_id');
    }

    /**
     * @return HasMany<User, $this>
     */
    public function hrUsers(): HasMany
    {
        return $this->hasMany(User::class, 'client_id');
    }

    /**
     * @return HasMany<Policy, $this>
     */
    public function policies(): HasMany
    {
        return $this->hasMany(Policy::class);
    }

    /**
     * @return HasMany<Risk, $this>
     */
    public function risks(): HasMany
    {
        return $this->hasMany(Risk::class);
    }

    /**
     * @return HasMany<Asset, $this>
     */
    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    }

    /**
     * @return HasMany<Claim, $this>
     */
    public function claims(): HasMany
    {
        return $this->hasMany(Claim::class);
    }

    /**
     * @return HasMany<EbScheme, $this>
     */
    public function ebSchemes(): HasMany
    {
        return $this->hasMany(EbScheme::class);
    }

    /**
     * @return HasMany<ClientEmailAddress, $this>
     */
    public function emailAddresses(): HasMany
    {
        return $this->hasMany(ClientEmailAddress::class);
    }

    /**
     * @return HasMany<ClientEmail, $this>
     */
    public function sentEmails(): HasMany
    {
        return $this->hasMany(ClientEmail::class);
    }

    /**
     * @return HasMany<PdpaConsent, $this>
     */
    public function pdpaConsents(): HasMany
    {
        return $this->hasMany(PdpaConsent::class);
    }
}
