<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\CalculatorEstimate;
use App\Models\Client;
use App\Models\ClientEmail;
use App\Models\ClientEmailAddress;
use App\Models\EmailInboxMessage;
use App\Models\PdpaAccessLog;
use App\Models\PdpaConsent;
use App\Models\PdpaErasureRequest;
use App\Models\Policy;
use App\Models\RecordDeclaration;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmailAndComplianceSeeder extends Seeder
{
    public function run(): void
    {
        $clients = Client::query()->get()->keyBy('code');
        $admin = User::query()->where('email', 'alfariskresources@gmail.com')->first();
        $redha = User::query()->where('email', 'redha@alfa-risk.com')->first();
        $alfa = $clients['ALFA'];
        $destini = $clients['DEST'];
        $destiniPrima = $clients['DEST-PRIMA'];
        $afintra = $clients['AFINTRA'];
        $saf = $clients['SAFIN'];

        $firePolicy = Policy::query()->where('policy_number', 'FPF-27183615')->first();

        // Client Email Addresses (Page 16)
        $registeredAddresses = [
            ['client_id' => $alfa->id, 'email_or_domain' => 'redha@alfa-risk.com', 'match_type' => 'address', 'note' => 'Director / PIC', 'added_by' => $admin?->id],
            ['client_id' => $alfa->id, 'email_or_domain' => 'redha@saf-integrated.com.my', 'match_type' => 'address', 'note' => 'Secondary corporate address', 'added_by' => $admin?->id],
            ['client_id' => $destini->id, 'email_or_domain' => '@destini.example.com', 'match_type' => 'domain', 'note' => 'Whole corporate domain', 'added_by' => $admin?->id],
            ['client_id' => $afintra->id, 'email_or_domain' => 'farah@afintra.example.com', 'match_type' => 'address', 'note' => 'Finance & Admin', 'added_by' => $admin?->id],
        ];

        foreach ($registeredAddresses as $addr) {
            ClientEmailAddress::query()->updateOrCreate(
                ['email_or_domain' => $addr['email_or_domain']],
                $addr
            );
        }

        // Email Inbox Messages (Page 14)
        $inboxMessages = [
            [
                'external_message_id' => 'msg-alfa-001',
                'from_name' => 'DigitalOcean',
                'from_email' => 'team@info.digitalocean.com',
                'sender_category' => 'unregistered',
                'subject' => 'Welcome to DigitalOcean',
                'body_preview' => 'Launch your first project with just a few clicks.',
                'is_read' => false,
                'is_claim_related' => false,
                'needs_review' => false,
                'attachments_count' => 0,
                'ai_status' => 'waiting_for_ai',
                'received_at' => '2026-12-09 16:15:00',
            ],
            [
                'external_message_id' => 'msg-alfa-002',
                'from_name' => 'admin@alfa-risk.com',
                'from_email' => 'admin@alfa-risk.com',
                'client_id' => $destini->id,
                'sender_category' => 'client',
                'subject' => 'RE: Destini Berhad - POI: 01/12/2026 to 31/11/2027',
                'body_preview' => 'Dear Bella, Good evening and wishing you a good week ahead. Attached are the renewal schedules.',
                'is_read' => false,
                'is_claim_related' => false,
                'needs_review' => true,
                'attachments_count' => 5,
                'attachments_meta' => [
                    ['name' => 'Destini_Fire_Renewal_Schedule.pdf', 'size' => 412000],
                    ['name' => 'Destini_SOC_Draft.xlsx', 'size' => 98000],
                ],
                'ai_status' => 'waiting_for_ai',
                'received_at' => '2026-12-09 16:12:00',
            ],
            [
                'external_message_id' => 'msg-alfa-003',
                'from_name' => 'admin@alfa-risk.com',
                'from_email' => 'admin@alfa-risk.com',
                'client_id' => $destiniPrima->id,
                'sender_category' => 'client',
                'subject' => 'RE: Quotation - Fire, Miscellaneous, Public Liability - Destini Prima',
                'body_preview' => 'Dear Amier, Good evening. Thank you for confirming the sums insured.',
                'is_read' => true,
                'is_claim_related' => false,
                'needs_review' => false,
                'attachments_count' => 2,
                'ai_status' => 'processed',
                'ai_summary' => 'Quotation follow-up for Destini Prima Fire, Misc & PL.',
                'received_at' => '2026-12-09 15:24:00',
            ],
            [
                'external_message_id' => 'msg-alfa-004',
                'from_name' => 'Nur Najwa',
                'from_email' => 'najwa@ajsb.com.my',
                'client_id' => $afintra->id,
                'sender_category' => 'insurer',
                'subject' => 'Re: CAR WC Policy - OCBC Bank - Afintra Technologies Sdn Bhd',
                'body_preview' => 'Hi, With reference to Clause 20(a), please arrange endorsement for OCBC Bank.',
                'is_read' => false,
                'is_claim_related' => false,
                'needs_review' => true,
                'attachments_count' => 1,
                'ai_status' => 'needs_review',
                'received_at' => '2026-12-09 12:36:00',
            ],
            [
                'external_message_id' => 'msg-alfa-005',
                'from_name' => 'McLarens Claims Desk',
                'from_email' => 'claims@mclarens.example.com',
                'client_id' => $destini->id,
                'sender_category' => 'insurer',
                'subject' => 'CLM-2026-001 Site Inspection Date – Glenmarie Warehouse',
                'body_preview' => 'Adjuster team proposes site survey on 12 Dec 2026 at 10:00 AM.',
                'is_read' => false,
                'is_claim_related' => true,
                'needs_review' => true,
                'attachments_count' => 1,
                'ai_status' => 'processed',
                'ai_summary' => 'Loss adjuster inspection scheduling for Fire claim CLM-2026-001.',
                'received_at' => '2026-12-09 10:45:00',
            ],
        ];

        foreach ($inboxMessages as $msg) {
            EmailInboxMessage::query()->updateOrCreate(
                ['external_message_id' => $msg['external_message_id']],
                $msg
            );
        }

        // Client Emails (Page 15)
        $clientEmails = [
            [
                'client_id' => $destini->id,
                'policy_id' => $firePolicy?->id,
                'recipient_email' => 'redha.pandai@gmail.com',
                'subject' => 'Insurance renewal reminder – Fire & Allied Perils (FPF-27183615) – Exp: 19 Dec 2026',
                'body' => 'Dear Redha, your Fire & Allied Perils policy FPF-27183615 is due for renewal.',
                'email_type' => 'renewal',
                'is_automatic' => true,
                'status' => 'sent',
                'sent_by_user_id' => null,
                'sent_by_name' => 'Alfa Risk Resources Sdn Bhd',
                'sent_at' => '2026-12-04 08:00:00',
            ],
            [
                'client_id' => $afintra->id,
                'policy_id' => null,
                'recipient_email' => 'Suparmansuhaila@gmail.com',
                'subject' => 'Insurance renewal reminder – Contractors\' Plant & Machinery (FGF-19381323)',
                'body' => 'Dear Suhaila, please review the upcoming renewal schedule for FGF-19381323.',
                'email_type' => 'renewal',
                'is_automatic' => false,
                'status' => 'replied',
                'sent_by_user_id' => $admin?->id,
                'sent_by_name' => 'Administrator',
                'sent_at' => '2026-12-03 10:15:00',
                'replied_at' => '2026-12-04 14:20:00',
            ],
            [
                'client_id' => $alfa->id,
                'policy_id' => null,
                'recipient_email' => 'redha.pandai@gmail.com',
                'subject' => 'Insurance renewal reminder – Home Secure (GSDHSGRW)',
                'body' => 'Reminder for Home Secure policy GSDHSGRW.',
                'email_type' => 'renewal',
                'is_automatic' => false,
                'status' => 'sent',
                'sent_by_user_id' => $admin?->id,
                'sent_by_name' => 'Administrator',
                'sent_at' => '2026-12-03 09:30:00',
            ],
        ];

        foreach ($clientEmails as $email) {
            ClientEmail::query()->updateOrCreate(
                ['subject' => $email['subject'], 'recipient_email' => $email['recipient_email']],
                $email
            );
        }

        // Record Declarations (Page 12)
        $declarations = [
            ['declaration_date' => '2026-12-08', 'declarant_name' => 'redha', 'nric' => '900101-14-5678', 'module' => 'Insurance Policy Register', 'action' => 'Added', 'record_reference' => 'FPF-27183615', 'client_id' => $destini->id, 'entered_at' => '2026-12-08 06:56:00'],
            ['declaration_date' => '2026-12-07', 'declarant_name' => 'redha', 'nric' => '900101-14-5678', 'module' => 'Insurance Policy Register', 'action' => 'Edited', 'record_reference' => 'ALL-90821450', 'client_id' => $destiniPrima->id, 'entered_at' => '2026-12-07 07:39:00'],
            ['declaration_date' => '2026-12-03', 'declarant_name' => 'MUHAMMAD REDHA', 'nric' => '990329-05-6305', 'module' => 'Asset Management', 'action' => 'Added', 'record_reference' => 'ALFA-AST-001', 'client_id' => $alfa->id, 'entered_at' => '2026-12-03 04:45:00'],
            ['declaration_date' => '2026-12-02', 'declarant_name' => 'MUHAMMAD REDHA', 'nric' => '990329-05-6305', 'module' => 'Claims Tracking', 'action' => 'Added', 'record_reference' => 'CLM-2026-001', 'client_id' => $destini->id, 'entered_at' => '2026-12-02 11:20:00'],
            ['declaration_date' => '2026-12-01', 'declarant_name' => 'redha', 'nric' => '900101-14-5678', 'module' => 'Corporate Risk Register', 'action' => 'Added', 'record_reference' => 'RSK-DEST-001', 'client_id' => $destini->id, 'entered_at' => '2026-12-01 15:10:00'],
        ];

        foreach ($declarations as $decl) {
            RecordDeclaration::query()->updateOrCreate(
                [
                    'record_reference' => $decl['record_reference'],
                    'action' => $decl['action'],
                    'entered_at' => $decl['entered_at'],
                ],
                [
                    'declaration_date' => $decl['declaration_date'],
                    'declarant_name' => $decl['declarant_name'],
                    'nric_encrypted' => $decl['nric'],
                    'nric_masked' => substr($decl['nric'], 0, 6).'-**-'.substr($decl['nric'], -4),
                    'module' => $decl['module'],
                    'client_id' => $decl['client_id'],
                    'user_id' => $redha?->id,
                ]
            );
        }

        // Audit Log sample
        if ($firePolicy && AuditLog::query()->count() === 0) {
            AuditLog::query()->create([
                'user_id' => $redha?->id,
                'user_name' => 'Muhammad Redha',
                'event' => 'created',
                'auditable_type' => Policy::class,
                'auditable_id' => $firePolicy->id,
                'old_values' => null,
                'new_values' => ['policy_number' => $firePolicy->policy_number, 'annual_premium' => $firePolicy->annual_premium],
                'ip_address' => '127.0.0.1',
                'created_at' => now()->subDays(1),
            ]);
        }

        // PDPA Consents (Active, Withdrawn, and 1 past 7-year retention for Retention Review)
        PdpaConsent::query()->updateOrCreate(
            ['subject_email' => 'redha.pandai@gmail.com', 'consent_type' => 'insurance_placement'],
            [
                'client_id' => $destini->id,
                'subject_name' => 'Muhammad Redha (Destini PIC)',
                'subject_nric_encrypted' => '900101-14-5678',
                'subject_nric_masked' => '900101-**-5678',
                'legal_basis' => 'contract',
                'purpose' => 'Placement, renewal administration, and claims handling for corporate insurance policies.',
                'status' => 'active',
                'consented_at' => '2026-01-15 09:00:00',
                'retention_until' => '2033-01-15',
                'recorded_by' => $admin?->id,
            ]
        );

        PdpaConsent::query()->updateOrCreate(
            ['subject_email' => 'former.employee@destini.example.com', 'consent_type' => 'eb_administration'],
            [
                'client_id' => $destini->id,
                'subject_name' => 'Zainal Abidin bin Yusof',
                'subject_nric_encrypted' => '820504-10-4411',
                'subject_nric_masked' => '820504-**-4411',
                'legal_basis' => 'consent',
                'purpose' => 'Employee Benefits GHS enrolment (legacy 2018 policy year).',
                'status' => 'withdrawn',
                'consented_at' => '2018-06-01 10:00:00',
                'withdrawn_at' => '2025-11-01 12:00:00',
                'withdrawal_reason' => 'Resigned from company; requested data review.',
                'retention_until' => '2025-06-01',
                'recorded_by' => $admin?->id,
            ]
        );

        if (PdpaAccessLog::query()->count() === 0) {
            PdpaAccessLog::query()->insert([
                [
                    'user_id' => $admin?->id,
                    'user_email' => 'alfariskresources@gmail.com',
                    'client_id' => null,
                    'action_type' => 'sign_in',
                    'resource_type' => User::class,
                    'resource_id' => $admin?->id,
                    'description' => 'Administrator signed in to Alfa Tech 360i',
                    'ip_address' => '127.0.0.1',
                    'created_at' => now()->subHours(2),
                ],
                [
                    'user_id' => $redha?->id,
                    'user_email' => 'redha@alfa-risk.com',
                    'client_id' => $destini->id,
                    'action_type' => 'export',
                    'resource_type' => Policy::class,
                    'resource_id' => $firePolicy?->id,
                    'description' => 'Exported Summary of Cover (SOC) PDF for Destini Berhad',
                    'ip_address' => '127.0.0.1',
                    'created_at' => now()->subHours(1),
                ],
            ]);
        }

        PdpaErasureRequest::query()->updateOrCreate(
            ['subject_identifier' => '820504-**-4411'],
            [
                'client_id' => $destini->id,
                'subject_name' => 'Zainal Abidin bin Yusof',
                'reason' => '7-year statutory retention period elapsed for legacy 2018 EB scheme.',
                'records_affected_count' => 2,
                'status' => 'pending_review',
                'requested_by' => $admin?->id,
            ]
        );

        // Calculator Estimate sample (Page 13)
        if (CalculatorEstimate::query()->count() === 0) {
            CalculatorEstimate::query()->create([
                'client_id' => $alfa->id,
                'user_id' => $redha?->id,
                'calculator_type' => 'home',
                'property_type' => 'Terrace / link house',
                'cover_building' => true,
                'cover_contents' => true,
                'building_sum_insured' => 450000.00,
                'contents_sum_insured' => 80000.00,
                'contents_location' => 'In the home (house, flat or apartment)',
                'fine_tune_options' => ['state' => 'Selangor', 'construction' => 'Class 1A Brick & Tile', 'age_years' => 8],
                'selected_perils' => ['PERIL_RSMD', 'PERIL_IMPACT', 'PERIL_BURST_PIPE', 'PERIL_STORM', 'PERIL_TREES'],
                'base_premium' => 874.00,
                'perils_premium' => 233.20,
                'sst_amount' => 0.00,
                'stamp_duty' => 10.00,
                'total_estimated_premium' => 1117.20,
            ]);
        }

        // Staff notification bell sample
        if ($admin && DB::table('notifications')->where('notifiable_id', $admin->id)->count() === 0) {
            DB::table('notifications')->insert([
                [
                    'id' => (string) Str::uuid(),
                    'type' => 'App\\Notifications\\PolicyRenewalReminder',
                    'notifiable_type' => User::class,
                    'notifiable_id' => $admin->id,
                    'data' => json_encode([
                        'title' => 'Policy expiring within 14 days',
                        'message' => 'Destini Berhad Fire & Allied Perils (FPF-27183615) expires on 19 Dec 2026.',
                        'severity' => 'high',
                    ]),
                    'read_at' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'id' => (string) Str::uuid(),
                    'type' => 'App\\Notifications\\PremiumPaymentOverdue',
                    'notifiable_type' => User::class,
                    'notifiable_id' => $admin->id,
                    'data' => json_encode([
                        'title' => 'Past Cash Before Cover deadline',
                        'message' => 'Afintra Technologies Motor policy (MOT-77319022) is past the 7-day grace deadline.',
                        'severity' => 'critical',
                    ]),
                    'read_at' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }
    }
}
