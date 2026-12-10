<?php

use App\Models\Asset;
use App\Models\CalculatorEstimate;
use App\Models\CalculatorRate;
use App\Models\Claim;
use App\Models\Client;
use App\Models\ClientEmail;
use App\Models\ClientEmailAddress;
use App\Models\Document;
use App\Models\EbBilling;
use App\Models\EbClaim;
use App\Models\EbMember;
use App\Models\EbMovement;
use App\Models\EbRequest;
use App\Models\EbScheme;
use App\Models\EmailInboxMessage;
use App\Models\Insurer;
use App\Models\PaymentTerm;
use App\Models\PdpaAccessLog;
use App\Models\PdpaConsent;
use App\Models\PdpaErasureRequest;
use App\Models\Policy;
use App\Models\PolicySocItem;
use App\Models\PremiumPayment;
use App\Models\RecordDeclaration;
use App\Models\Risk;
use App\Models\Stakeholder;
use App\Models\SystemFeature;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\WorkspaceLayout;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

test('database seeder populates all modules and is idempotent', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(Client::query()->count())->toBe(5)
        ->and(Insurer::query()->count())->toBe(7)
        ->and(Stakeholder::query()->count())->toBe(12)
        ->and(User::query()->count())->toBe(8)
        ->and(SystemFeature::query()->count())->toBe(13)
        ->and(SystemSetting::query()->count())->toBe(11)
        ->and(PaymentTerm::query()->count())->toBe(12)
        ->and(WorkspaceLayout::query()->count())->toBe(3)
        ->and(Policy::query()->count())->toBe(9)
        ->and(PolicySocItem::query()->count())->toBe(2)
        ->and(PremiumPayment::query()->count())->toBe(3)
        ->and(Risk::query()->count())->toBe(8)
        ->and(Asset::query()->count())->toBe(7)
        ->and(EbScheme::query()->count())->toBe(2)
        ->and(EbMember::query()->count())->toBe(4)
        ->and(EbMovement::query()->count())->toBe(1)
        ->and(EbClaim::query()->count())->toBe(2)
        ->and(EbRequest::query()->count())->toBe(1)
        ->and(EbBilling::query()->count())->toBe(1)
        ->and(Claim::query()->count())->toBe(6)
        ->and(Document::query()->count())->toBe(3)
        ->and(ClientEmailAddress::query()->count())->toBe(4)
        ->and(EmailInboxMessage::query()->count())->toBe(5)
        ->and(ClientEmail::query()->count())->toBe(3)
        ->and(CalculatorRate::query()->count())->toBe(14)
        ->and(CalculatorEstimate::query()->count())->toBe(1)
        ->and(RecordDeclaration::query()->count())->toBe(5)
        ->and(PdpaConsent::query()->count())->toBe(2)
        ->and(PdpaAccessLog::query()->count())->toBe(2)
        ->and(PdpaErasureRequest::query()->count())->toBe(1);
});

test('pdpa nric fields are stored encrypted in the database', function () {
    $this->seed(DatabaseSeeder::class);

    $member = EbMember::query()->where('employee_id_no', 'DST-1001')->firstOrFail();
    $rawNric = DB::table('eb_members')->where('id', $member->id)->value('nric_encrypted');

    expect($member->nric_encrypted)->toBe('880412-10-5421')
        ->and($rawNric)->not->toBe('880412-10-5421');

    $declaration = RecordDeclaration::query()->firstOrFail();
    $rawDeclNric = DB::table('record_declarations')->where('id', $declaration->id)->value('nric_encrypted');

    expect($rawDeclNric)->not->toBe($declaration->nric_encrypted);
});

test('model relationships resolve cleanly across core modules', function () {
    $this->seed(DatabaseSeeder::class);

    $destini = Client::query()->where('code', 'DEST')->firstOrFail();
    $hrUser = User::query()->where('email', 'hr@destini.example.com')->firstOrFail();

    expect($destini->subsidiaries)->toHaveCount(1)
        ->and($destini->policies->count())->toBeGreaterThanOrEqual(3)
        ->and($destini->ebSchemes)->toHaveCount(1)
        ->and($hrUser->client?->id)->toBe($destini->id)
        ->and($destini->risks->count())->toBeGreaterThanOrEqual(3);
});
