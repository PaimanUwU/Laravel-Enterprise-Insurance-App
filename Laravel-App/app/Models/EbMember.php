<?php

namespace App\Models;

use Database\Factories\EbMemberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'eb_scheme_id',
    'client_id',
    'principal_member_id',
    'employee_id_no',
    'full_name',
    'nric_encrypted',
    'nric_last4',
    'relationship',
    'date_of_birth',
    'gender',
    'plan_category',
    'sum_assured',
    'effective_date',
    'termination_date',
    'status',
    'email',
    'phone',
])]
#[Hidden(['nric_encrypted'])]
class EbMember extends Model
{
    /** @use HasFactory<EbMemberFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'nric_encrypted' => 'encrypted',
            'date_of_birth' => 'date',
            'sum_assured' => 'decimal:2',
            'effective_date' => 'date',
            'termination_date' => 'date',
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

    /**
     * @return BelongsTo<EbMember, $this>
     */
    public function principal(): BelongsTo
    {
        return $this->belongsTo(EbMember::class, 'principal_member_id');
    }

    /**
     * @return HasMany<EbMember, $this>
     */
    public function dependants(): HasMany
    {
        return $this->hasMany(EbMember::class, 'principal_member_id');
    }

    /**
     * @return HasMany<EbClaim, $this>
     */
    public function claims(): HasMany
    {
        return $this->hasMany(EbClaim::class);
    }
}
