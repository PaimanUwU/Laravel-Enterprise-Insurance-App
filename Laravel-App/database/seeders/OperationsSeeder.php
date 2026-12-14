<?php

namespace Database\Seeders;

use App\Models\Asset;
use App\Models\Claim;
use App\Models\ClaimFollowUp;
use App\Models\Client;
use App\Models\Document;
use App\Models\EbBilling;
use App\Models\EbClaim;
use App\Models\EbMember;
use App\Models\EbMovement;
use App\Models\EbRequest;
use App\Models\EbScheme;
use App\Models\Insurer;
use App\Models\Policy;
use App\Models\PolicySocItem;
use App\Models\PremiumPayment;
use App\Models\Risk;
use App\Models\User;
use Illuminate\Database\Seeder;

class OperationsSeeder extends Seeder
{
    public function run(): void
    {
        $clients = Client::query()->get()->keyBy('code');
        $insurers = Insurer::query()->get()->keyBy('code');
        $redha = User::query()->where('email', 'redha@alfa-risk.com')->first();
        $najwa = User::query()->where('email', 'najwa@alfa-risk.com')->first();
        $hrDestini = User::query()->where('email', 'hr@destini.example.com')->first();
        $admin = User::query()->where('email', 'alfariskresources@gmail.com')->first();

        $alfa = $clients['ALFA'];
        $destini = $clients['DEST'];
        $destiniPrima = $clients['DEST-PRIMA'];
        $afintra = $clients['AFINTRA'];
        $saf = $clients['SAFIN'];

        $policiesData = [
            [
                'policy_number' => 'FPF-27183615',
                'client_id' => $destini->id,
                'insurer_id' => $insurers['ALLIANZ']->id,
                'account_manager_id' => $redha?->id,
                'insurance_class' => 'Fire & Allied Perils',
                'piam_code' => '1001',
                'is_eb_policy' => false,
                'status' => 'pending_renewal',
                'inception_date' => '2025-12-20',
                'expiry_date' => '2026-12-19',
                'sum_insured' => 12500000.00,
                'annual_premium' => 28400.00,
                'sst_amount' => 2272.00,
                'stamp_duty' => 10.00,
                'total_payable' => 30682.00,
                'commission_rate' => 15.00,
                'commission_amount' => 4260.00,
                'excess_details' => 'RM 5,000 each and every loss on Flood & Storm perils.',
                'location_risk' => 'Hicom-Glenmarie Industrial Park, Shah Alam, Selangor',
                'latitude' => 3.0815000,
                'longitude' => 101.5642000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-02-18',
                'payment_status' => 'paid',
                'paid_amount' => 30682.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'sent',
                'last_reminded_at' => now()->subDays(5),
                'notes' => 'Due for renewal within 14 days; renewal quotation received from Allianz.',
            ],
            [
                'policy_number' => 'ALL-90821450',
                'client_id' => $destiniPrima->id,
                'insurer_id' => $insurers['ETIQA']->id,
                'account_manager_id' => $redha?->id,
                'insurance_class' => 'All Risks',
                'piam_code' => '2015',
                'is_eb_policy' => false,
                'status' => 'active',
                'inception_date' => '2026-12-01',
                'expiry_date' => '2027-11-30',
                'sum_insured' => 4800000.00,
                'annual_premium' => 19200.00,
                'sst_amount' => 1536.00,
                'stamp_duty' => 10.00,
                'total_payable' => 20746.00,
                'commission_rate' => 15.00,
                'commission_amount' => 2880.00,
                'excess_details' => 'RM 2,500 each and every loss.',
                'location_risk' => 'Lot 14, Subang Aerospace Park, Subang, Selangor',
                'latitude' => 3.1306000,
                'longitude' => 101.5493000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2027-01-30',
                'payment_status' => 'part_paid',
                'paid_amount' => 10000.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'scheduled',
                'notes' => 'Aviation calibration tools & ground support equipment.',
            ],
            [
                'policy_number' => 'PUB-44102938',
                'client_id' => $destini->id,
                'insurer_id' => $insurers['TOKIO']->id,
                'account_manager_id' => $redha?->id,
                'insurance_class' => 'Public Liability',
                'piam_code' => '3040',
                'is_eb_policy' => false,
                'status' => 'active',
                'inception_date' => '2026-03-01',
                'expiry_date' => '2027-02-28',
                'sum_insured' => 5000000.00,
                'annual_premium' => 12500.00,
                'sst_amount' => 1000.00,
                'stamp_duty' => 10.00,
                'total_payable' => 13510.00,
                'commission_rate' => 20.00,
                'commission_amount' => 2500.00,
                'excess_details' => 'RM 5,000 third-party property damage only.',
                'location_risk' => 'Malaysia-wide premises & operations',
                'latitude' => 3.0738000,
                'longitude' => 101.5183000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-04-30',
                'payment_status' => 'paid',
                'paid_amount' => 13510.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'none',
            ],
            [
                'policy_number' => 'CAR-2026-0091',
                'client_id' => $afintra->id,
                'insurer_id' => $insurers['TAKAFUL']->id,
                'account_manager_id' => $najwa?->id,
                'insurance_class' => 'Contractors\' All Risk',
                'piam_code' => '4010',
                'is_eb_policy' => false,
                'status' => 'active',
                'inception_date' => '2026-10-15',
                'expiry_date' => '2027-10-14',
                'sum_insured' => 8500000.00,
                'annual_premium' => 23800.00,
                'sst_amount' => 1904.00,
                'stamp_duty' => 10.00,
                'total_payable' => 25714.00,
                'commission_rate' => 15.00,
                'commission_amount' => 3570.00,
                'excess_details' => 'RM 10,000 Major Perils / RM 5,000 Others.',
                'location_risk' => 'Shah Alam Industrial Automation Site, Seksyen 23',
                'latitude' => 3.0485000,
                'longitude' => 101.5221000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-12-14',
                'payment_status' => 'unpaid',
                'paid_amount' => 0.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'sent',
                'last_reminded_at' => now()->subDays(2),
                'notes' => 'Due within 14 days! Follow up with Afintra finance.',
            ],
            [
                'policy_number' => 'MOT-77319022',
                'client_id' => $afintra->id,
                'insurer_id' => $insurers['LONPAC']->id,
                'account_manager_id' => $najwa?->id,
                'insurance_class' => 'Motor',
                'piam_code' => '5001',
                'is_eb_policy' => false,
                'status' => 'active',
                'inception_date' => '2026-11-20',
                'expiry_date' => '2027-11-19',
                'sum_insured' => 420000.00,
                'annual_premium' => 9850.00,
                'sst_amount' => 788.00,
                'stamp_duty' => 10.00,
                'total_payable' => 10648.00,
                'commission_rate' => 10.00,
                'commission_amount' => 985.00,
                'excess_details' => 'Compulsory excess RM 400 per vehicle.',
                'location_risk' => 'Petaling Jaya Fleet (4 Commercial Vans)',
                'latitude' => 3.1073000,
                'longitude' => 101.6067000,
                'payment_term_type' => 'cash_before_cover',
                'payment_term_days' => 7,
                'payment_due_date' => '2026-11-27',
                'payment_status' => 'unpaid',
                'paid_amount' => 0.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'overdue',
                'notes' => 'Past Cash Before Cover 7-day grace deadline – cover at risk.',
            ],
            [
                'policy_number' => 'CYB-33018841',
                'client_id' => $saf->id,
                'insurer_id' => $insurers['CHUBB']->id,
                'account_manager_id' => $najwa?->id,
                'insurance_class' => 'Cyber Liability',
                'piam_code' => '6090',
                'is_eb_policy' => false,
                'status' => 'pending_renewal',
                'inception_date' => '2026-01-25',
                'expiry_date' => '2027-01-24',
                'sum_insured' => 3000000.00,
                'annual_premium' => 14500.00,
                'sst_amount' => 1160.00,
                'stamp_duty' => 10.00,
                'total_payable' => 15670.00,
                'commission_rate' => 15.00,
                'commission_amount' => 2175.00,
                'excess_details' => 'RM 15,000 each and every claim.',
                'location_risk' => 'Cyberjaya Data Operations Centre',
                'latitude' => 2.9213000,
                'longitude' => 101.6559000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-03-26',
                'payment_status' => 'paid',
                'paid_amount' => 15670.00,
                'auto_reminder_enabled' => false,
                'reminder_status' => 'none',
            ],
            [
                'policy_number' => 'OFF-11029485',
                'client_id' => $alfa->id,
                'insurer_id' => $insurers['ALLIANZ']->id,
                'account_manager_id' => $redha?->id,
                'insurance_class' => 'All Risks',
                'piam_code' => '2010',
                'is_eb_policy' => false,
                'status' => 'active',
                'inception_date' => '2026-04-01',
                'expiry_date' => '2027-03-31',
                'sum_insured' => 350000.00,
                'annual_premium' => 1850.00,
                'sst_amount' => 148.00,
                'stamp_duty' => 10.00,
                'total_payable' => 2008.00,
                'commission_rate' => 15.00,
                'commission_amount' => 277.50,
                'excess_details' => 'RM 500 each and every loss.',
                'location_risk' => 'Taman Bukit Subang Office, Shah Alam',
                'latitude' => 3.1672000,
                'longitude' => 101.5194000,
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-05-31',
                'payment_status' => 'paid',
                'paid_amount' => 2008.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'none',
            ],
            [
                'policy_number' => 'EB-GHS-2026-881',
                'client_id' => $destini->id,
                'insurer_id' => $insurers['AIA']->id,
                'account_manager_id' => $redha?->id,
                'insurance_class' => 'Employee Benefits - GHS',
                'piam_code' => '9001',
                'is_eb_policy' => true,
                'status' => 'active',
                'inception_date' => '2026-02-01',
                'expiry_date' => '2027-01-31',
                'sum_insured' => 6000000.00,
                'annual_premium' => 92400.00,
                'sst_amount' => 0.00,
                'stamp_duty' => 10.00,
                'total_payable' => 92410.00,
                'commission_rate' => 10.00,
                'commission_amount' => 9240.00,
                'excess_details' => 'As per GHS Schedule of Benefits (Plan A / B / C).',
                'location_risk' => 'All permanent employees & dependants',
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-04-02',
                'payment_status' => 'paid',
                'paid_amount' => 92410.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'none',
            ],
            [
                'policy_number' => 'EB-GTL-2026-412',
                'client_id' => $afintra->id,
                'insurer_id' => $insurers['AIA']->id,
                'account_manager_id' => $najwa?->id,
                'insurance_class' => 'Employee Benefits - GTL',
                'piam_code' => '9002',
                'is_eb_policy' => true,
                'status' => 'active',
                'inception_date' => '2026-05-01',
                'expiry_date' => '2027-04-30',
                'sum_insured' => 4500000.00,
                'annual_premium' => 24600.00,
                'sst_amount' => 0.00,
                'stamp_duty' => 10.00,
                'total_payable' => 24610.00,
                'commission_rate' => 10.00,
                'commission_amount' => 2460.00,
                'excess_details' => 'Death / TPD 36x basic monthly salary.',
                'location_risk' => 'Afintra Technologies Malaysia staff',
                'payment_term_type' => 'premium_warranty',
                'payment_term_days' => 60,
                'payment_due_date' => '2026-06-30',
                'payment_status' => 'paid',
                'paid_amount' => 24610.00,
                'auto_reminder_enabled' => true,
                'reminder_status' => 'none',
            ],
        ];

        $policies = [];
        foreach ($policiesData as $data) {
            $policies[$data['policy_number']] = Policy::query()->updateOrCreate(
                ['policy_number' => $data['policy_number']],
                $data
            );
        }

        // SOC items for Fire & All Risks policies
        $firePolicy = $policies['FPF-27183615'];
        PolicySocItem::query()->updateOrCreate(
            ['policy_id' => $firePolicy->id, 'section_name' => 'Section I - Building'],
            [
                'risk_description' => 'Main Engineering Factory & Office Block (Class 1A Construction)',
                'location' => 'Hicom-Glenmarie Industrial Park, Shah Alam',
                'sum_insured' => 7500000.00,
                'rate_percent' => 0.1950,
                'premium' => 14625.00,
                'excess' => 'RM 5,000 each & every loss (Flood/Storm)',
                'piam_code' => '1001',
                'clauses' => 'Escalation Clause 10%; Reinstatement Value Clause; Flood, Storm & Tempest Endorsement.',
                'sort_order' => 1,
            ]
        );
        PolicySocItem::query()->updateOrCreate(
            ['policy_id' => $firePolicy->id, 'section_name' => 'Section II - Plant & Stock'],
            [
                'risk_description' => 'CNC Machinery, Testing Rigs, and Aviation Spare Parts Inventory',
                'location' => 'Hicom-Glenmarie Industrial Park, Shah Alam',
                'sum_insured' => 5000000.00,
                'rate_percent' => 0.2755,
                'premium' => 13775.00,
                'excess' => 'RM 2,500 each & every loss',
                'piam_code' => '1002',
                'clauses' => 'Stock Declaration Clause; Designation of Property Clause; Removal of Debris 10%.',
                'sort_order' => 2,
            ]
        );

        // Premium Payments (including recent within 30 days)
        PremiumPayment::query()->updateOrCreate(
            ['reference_no' => 'PAY-2026-0101'],
            [
                'policy_id' => $policies['ALL-90821450']->id,
                'client_id' => $destiniPrima->id,
                'payment_date' => '2026-12-02',
                'amount' => 10000.00,
                'payment_method' => 'bank_transfer',
                'insurer_receipt_no' => 'EGIB-OR-88291',
                'status' => 'verified',
                'notes' => 'First instalment received; balance RM 10,746 due Jan 2027.',
                'recorded_by' => $admin?->id,
            ]
        );
        PremiumPayment::query()->updateOrCreate(
            ['reference_no' => 'PAY-2026-0098'],
            [
                'policy_id' => $firePolicy->id,
                'client_id' => $destini->id,
                'payment_date' => '2026-11-18',
                'amount' => 30682.00,
                'payment_method' => 'fpx',
                'insurer_receipt_no' => 'AGIC-OR-55104',
                'status' => 'verified',
                'notes' => 'Full settlement within Premium Warranty.',
                'recorded_by' => $redha?->id,
            ]
        );
        PremiumPayment::query()->updateOrCreate(
            ['reference_no' => 'PAY-2026-0092'],
            [
                'policy_id' => $policies['OFF-11029485']->id,
                'client_id' => $alfa->id,
                'payment_date' => '2026-04-15',
                'amount' => 2008.00,
                'payment_method' => 'bank_transfer',
                'insurer_receipt_no' => 'AGIC-OR-44012',
                'status' => 'verified',
                'recorded_by' => $redha?->id,
            ]
        );

        // Corporate Risk Register (covers all 4 severity bands + closed risk)
        $risks = [
            ['risk_code' => 'RSK-DEST-001', 'client_id' => $destini->id, 'policy_id' => $firePolicy->id, 'title' => 'Flash flood exposure at Glenmarie warehouse ground floor', 'description' => 'Seasonal monsoon runoff near Sungai Damansara increases water ingress risk to stored aviation tooling.', 'category' => 'Property & Fire', 'likelihood' => 4, 'impact' => 5, 'risk_score' => 20, 'severity' => 'extreme', 'residual_likelihood' => 2, 'residual_impact' => 4, 'residual_score' => 8, 'risk_owner' => 'Facilities Manager', 'existing_controls' => 'Flood barriers & elevated racking', 'mitigation_plan' => 'Install automated sump pumps and verify Flood peril limit.', 'status' => 'mitigating', 'review_date' => '2027-01-15'],
            ['risk_code' => 'RSK-DEST-002', 'client_id' => $destiniPrima->id, 'policy_id' => $policies['ALL-90821450']->id, 'title' => 'Uninsured calibration equipment during off-site transit', 'description' => 'Precision avionics test rigs transported between Subang and Kuantan bases.', 'category' => 'Operational', 'likelihood' => 3, 'impact' => 4, 'risk_score' => 12, 'severity' => 'high', 'residual_likelihood' => 2, 'residual_impact' => 3, 'residual_score' => 6, 'risk_owner' => 'Logistics Lead', 'existing_controls' => 'Shock-proof flight cases & All Risks transit extension', 'mitigation_plan' => 'Enforce pre-dispatch asset checklist.', 'status' => 'open', 'review_date' => '2027-02-01'],
            ['risk_code' => 'RSK-AFIN-001', 'client_id' => $afintra->id, 'policy_id' => $policies['MOT-77319022']->id, 'title' => 'Motor fleet cover lapse due to unpaid Cash Before Cover premium', 'description' => '4 commercial vans past 7-day working grace deadline.', 'category' => 'Regulatory / Compliance', 'likelihood' => 5, 'impact' => 4, 'risk_score' => 20, 'severity' => 'extreme', 'residual_likelihood' => 1, 'residual_impact' => 4, 'residual_score' => 4, 'risk_owner' => 'Finance Controller', 'existing_controls' => 'Automated daily payment reminders', 'mitigation_plan' => 'Immediate FPX settlement with Lonpac.', 'status' => 'open', 'review_date' => '2026-12-12'],
            ['risk_code' => 'RSK-AFIN-002', 'client_id' => $afintra->id, 'policy_id' => $policies['CAR-2026-0091']->id, 'title' => 'Subcontractor injury on Seksyen 23 automation site', 'description' => 'High-voltage panel commissioning carries electrocution and fall hazards.', 'category' => 'People / HSE', 'likelihood' => 3, 'impact' => 5, 'risk_score' => 15, 'severity' => 'high', 'residual_likelihood' => 2, 'residual_impact' => 4, 'residual_score' => 8, 'risk_owner' => 'HSE Officer', 'existing_controls' => 'LOTO procedure & CIDB Green Card verification', 'mitigation_plan' => 'Confirm Principal\'s Liability & SOCSO compliance.', 'status' => 'monitoring', 'review_date' => '2027-03-01'],
            ['risk_code' => 'RSK-SAFIN-001', 'client_id' => $saf->id, 'policy_id' => $policies['CYB-33018841']->id, 'title' => 'Ransomware attack on cloud ERP & client ticketing database', 'description' => 'Phishing vector targeting remote DevOps engineers.', 'category' => 'Cyber & Data', 'likelihood' => 3, 'impact' => 4, 'risk_score' => 12, 'severity' => 'high', 'residual_likelihood' => 2, 'residual_impact' => 3, 'residual_score' => 6, 'risk_owner' => 'CISO', 'existing_controls' => 'Hardware MFA & immutable daily backups', 'mitigation_plan' => 'Renew Chubb Cyber policy & run tabletop drill.', 'status' => 'mitigating', 'review_date' => '2027-01-10'],
            ['risk_code' => 'RSK-ALFA-001', 'client_id' => $alfa->id, 'policy_id' => $policies['OFF-11029485']->id, 'title' => 'Office power surge damaging server & workstations', 'description' => 'Lightning storm in Shah Alam area.', 'category' => 'Property & Fire', 'likelihood' => 2, 'impact' => 3, 'risk_score' => 6, 'severity' => 'medium', 'residual_likelihood' => 1, 'residual_impact' => 2, 'residual_score' => 2, 'risk_owner' => 'IT Admin', 'existing_controls' => 'Online UPS & surge protectors', 'mitigation_plan' => 'Annual electrical earthing inspection.', 'status' => 'monitoring', 'review_date' => '2027-04-01'],
            ['risk_code' => 'RSK-DEST-003', 'client_id' => $destini->id, 'policy_id' => $policies['PUB-44102938']->id, 'title' => 'Third-party visitor slip and fall at lobby', 'description' => 'Wet marble flooring during rainy weather.', 'category' => 'Liability', 'likelihood' => 2, 'impact' => 2, 'risk_score' => 4, 'severity' => 'low', 'residual_likelihood' => 1, 'residual_impact' => 2, 'residual_score' => 2, 'risk_owner' => 'Building Admin', 'existing_controls' => 'Anti-slip mats & caution signage', 'mitigation_plan' => 'Routine housekeeping log.', 'status' => 'monitoring', 'review_date' => '2027-06-01'],
            ['risk_code' => 'RSK-DEST-004', 'client_id' => $destini->id, 'policy_id' => null, 'title' => 'Legacy fuel tank decommissioning environmental hazard', 'description' => 'Underground tank removed and soil remediated in Q3.', 'category' => 'Regulatory / Compliance', 'likelihood' => 1, 'impact' => 3, 'risk_score' => 3, 'severity' => 'low', 'residual_likelihood' => 1, 'residual_impact' => 1, 'residual_score' => 1, 'risk_owner' => 'EHS Lead', 'existing_controls' => 'DOE clearance certificate obtained', 'mitigation_plan' => 'Closed after DOE sign-off.', 'status' => 'closed', 'closed_at' => now()->subMonth()],
        ];

        foreach ($risks as $risk) {
            Risk::query()->updateOrCreate(['risk_code' => $risk['risk_code']], $risk);
        }

        // Asset Management
        $assets = [
            ['asset_code' => 'DEST-AST-001', 'client_id' => $destini->id, 'policy_id' => $firePolicy->id, 'name' => 'Glenmarie Main Factory & Office Building', 'asset_type' => 'building', 'location' => 'Shah Alam, Selangor', 'recorded_value' => 7500000.00, 'insured_value' => 7500000.00, 'coverage_status' => 'insured', 'review_status' => 'reviewed', 'acquisition_date' => '2019-06-01', 'last_reviewed_at' => now()->subDays(20)],
            ['asset_code' => 'DEST-AST-002', 'client_id' => $destini->id, 'policy_id' => $firePolicy->id, 'name' => 'CNC Precision Machining Line & Spare Parts', 'asset_type' => 'machinery_plant', 'location' => 'Shah Alam, Selangor', 'recorded_value' => 5800000.00, 'insured_value' => 5000000.00, 'coverage_status' => 'under_insured', 'review_status' => 'action_required', 'acquisition_date' => '2023-03-15', 'last_reviewed_at' => now()->subDays(7), 'notes' => 'RM 800,000 shortfall following new CNC lathe acquisition.'],
            ['asset_code' => 'DESTP-AST-001', 'client_id' => $destiniPrima->id, 'policy_id' => $policies['ALL-90821450']->id, 'name' => 'Avionics Calibration & Ground Support Rigs', 'asset_type' => 'machinery_plant', 'location' => 'Subang Aerospace Park', 'recorded_value' => 4800000.00, 'insured_value' => 4800000.00, 'coverage_status' => 'insured', 'review_status' => 'reviewed', 'acquisition_date' => '2024-08-10', 'last_reviewed_at' => now()->subDays(10)],
            ['asset_code' => 'AFIN-AST-001', 'client_id' => $afintra->id, 'policy_id' => $policies['MOT-77319022']->id, 'name' => 'Commercial Service Van Fleet (4 Units)', 'asset_type' => 'motor_vehicle', 'location' => 'Petaling Jaya, Selangor', 'recorded_value' => 420000.00, 'insured_value' => 420000.00, 'coverage_status' => 'expired', 'review_status' => 'action_required', 'acquisition_date' => '2024-01-12', 'notes' => 'Payment past CBC grace deadline.'],
            ['asset_code' => 'AFIN-AST-002', 'client_id' => $afintra->id, 'policy_id' => null, 'name' => 'PLC & Robotics Component Stock', 'asset_type' => 'inventory_stock', 'location' => 'Petaling Jaya Warehouse', 'recorded_value' => 650000.00, 'insured_value' => 0.00, 'coverage_status' => 'uninsured', 'review_status' => 'pending_review', 'acquisition_date' => '2026-09-01', 'notes' => 'No Fire/Burglary cover recorded yet.'],
            ['asset_code' => 'SAFIN-AST-001', 'client_id' => $saf->id, 'policy_id' => null, 'name' => 'Cyberjaya Server Rack & Network Core', 'asset_type' => 'it_electronics', 'location' => 'Cyberjaya, Selangor', 'recorded_value' => 380000.00, 'insured_value' => 0.00, 'coverage_status' => 'uninsured', 'review_status' => 'pending_review', 'acquisition_date' => '2025-05-20'],
            ['asset_code' => 'ALFA-AST-001', 'client_id' => $alfa->id, 'policy_id' => $policies['OFF-11029485']->id, 'name' => 'Bukit Subang Office Equipment & Workstations', 'asset_type' => 'office_equipment', 'location' => 'Taman Bukit Subang, Shah Alam', 'recorded_value' => 350000.00, 'insured_value' => 350000.00, 'coverage_status' => 'insured', 'review_status' => 'reviewed', 'acquisition_date' => '2024-11-01', 'last_reviewed_at' => now()->subDays(6)],
        ];

        foreach ($assets as $asset) {
            Asset::query()->updateOrCreate(['asset_code' => $asset['asset_code']], $asset);
        }

        // Employee Benefits Schemes, Members, Movements, Claims, Requests, Billings
        $ghsScheme = EbScheme::query()->updateOrCreate(
            ['scheme_code' => 'EB-DEST-GHS-2026'],
            [
                'client_id' => $destini->id,
                'policy_id' => $policies['EB-GHS-2026-881']->id,
                'insurer_id' => $insurers['AIA']->id,
                'name' => 'Destini Group Hospitalisation & Surgical (GHS)',
                'scheme_type' => 'ghs',
                'policy_number' => 'EB-GHS-2026-881',
                'period_start' => '2026-02-01',
                'period_end' => '2027-01-31',
                'annual_premium' => 92400.00,
                'status' => 'active',
                'notes' => 'Renewal due within 60 days; loss ratio monitoring active.',
            ]
        );

        $gtlScheme = EbScheme::query()->updateOrCreate(
            ['scheme_code' => 'EB-AFIN-GTL-2026'],
            [
                'client_id' => $afintra->id,
                'policy_id' => $policies['EB-GTL-2026-412']->id,
                'insurer_id' => $insurers['AIA']->id,
                'name' => 'Afintra Group Term Life (GTL)',
                'scheme_type' => 'gtl',
                'policy_number' => 'EB-GTL-2026-412',
                'period_start' => '2026-05-01',
                'period_end' => '2027-04-30',
                'annual_premium' => 24600.00,
                'status' => 'active',
            ]
        );

        $emp1 = EbMember::query()->updateOrCreate(
            ['eb_scheme_id' => $ghsScheme->id, 'employee_id_no' => 'DST-1001'],
            [
                'client_id' => $destini->id,
                'full_name' => 'Ahmad Faizal bin Osman',
                'nric_encrypted' => '880412-10-5421',
                'nric_last4' => '5421',
                'relationship' => 'employee',
                'date_of_birth' => '1988-04-12',
                'gender' => 'male',
                'plan_category' => 'Managerial',
                'sum_assured' => 150000.00,
                'effective_date' => '2026-02-01',
                'status' => 'active',
                'email' => 'faizal@destini.example.com',
                'phone' => '012-334 8891',
            ]
        );

        EbMember::query()->updateOrCreate(
            ['eb_scheme_id' => $ghsScheme->id, 'employee_id_no' => 'DST-1001-S1'],
            [
                'client_id' => $destini->id,
                'principal_member_id' => $emp1->id,
                'full_name' => 'Nurul Izzati binti Kamal',
                'nric_encrypted' => '900819-14-6122',
                'nric_last4' => '6122',
                'relationship' => 'spouse',
                'date_of_birth' => '1990-08-19',
                'gender' => 'female',
                'plan_category' => 'Managerial',
                'sum_assured' => 150000.00,
                'effective_date' => '2026-02-01',
                'status' => 'active',
            ]
        );

        $emp2 = EbMember::query()->updateOrCreate(
            ['eb_scheme_id' => $ghsScheme->id, 'employee_id_no' => 'DST-1042'],
            [
                'client_id' => $destini->id,
                'full_name' => 'Siti Khadijah binti Ismail',
                'nric_encrypted' => '940223-08-5104',
                'nric_last4' => '5104',
                'relationship' => 'employee',
                'date_of_birth' => '1994-02-23',
                'gender' => 'female',
                'plan_category' => 'Executive',
                'sum_assured' => 100000.00,
                'effective_date' => '2026-02-01',
                'status' => 'active',
                'email' => 'khadijah@destini.example.com',
                'phone' => '013-902 1145',
            ]
        );

        EbMember::query()->updateOrCreate(
            ['eb_scheme_id' => $gtlScheme->id, 'employee_id_no' => 'AFN-2001'],
            [
                'client_id' => $afintra->id,
                'full_name' => 'Tan Wei Ming',
                'nric_encrypted' => '911105-07-5539',
                'nric_last4' => '5539',
                'relationship' => 'employee',
                'date_of_birth' => '1991-11-05',
                'gender' => 'male',
                'plan_category' => 'Executive',
                'sum_assured' => 250000.00,
                'effective_date' => '2026-05-01',
                'status' => 'active',
                'email' => 'weiming@afintra.example.com',
                'phone' => '016-778 2310',
            ]
        );

        EbMovement::query()->updateOrCreate(
            ['eb_scheme_id' => $ghsScheme->id, 'member_name' => 'Muhammad Danish bin Razali'],
            [
                'client_id' => $destini->id,
                'movement_type' => 'addition',
                'effective_date' => '2026-12-01',
                'details' => ['plan_category' => 'Executive', 'employee_id_no' => 'DST-1099'],
                'status' => 'submitted',
                'awaiting_alfa_action' => true,
                'requested_by' => $hrDestini?->id,
                'notes' => 'New hire December onboarding; submit to AIA portal.',
            ]
        );

        EbClaim::query()->updateOrCreate(
            ['claim_no' => 'EBCLM-2026-031'],
            [
                'eb_scheme_id' => $ghsScheme->id,
                'eb_member_id' => $emp1->id,
                'client_id' => $destini->id,
                'claim_type' => 'inpatient',
                'admission_date' => '2026-10-12',
                'discharge_date' => '2026-10-15',
                'hospital_clinic' => 'KPJ Damansara Specialist Hospital',
                'diagnosis' => 'Acute Appendicitis (Laparoscopic Appendectomy)',
                'claimed_amount' => 18450.00,
                'approved_amount' => 17900.00,
                'paid_amount' => 17900.00,
                'status' => 'paid',
                'awaiting_alfa_action' => false,
                'submitted_at' => now()->subMonths(2),
                'settled_at' => now()->subMonth(),
            ]
        );

        EbClaim::query()->updateOrCreate(
            ['claim_no' => 'EBCLM-2026-044'],
            [
                'eb_scheme_id' => $ghsScheme->id,
                'eb_member_id' => $emp2->id,
                'client_id' => $destini->id,
                'claim_type' => 'outpatient',
                'admission_date' => '2026-12-03',
                'discharge_date' => '2026-12-03',
                'hospital_clinic' => 'Subang Jaya Medical Centre (SJMC)',
                'diagnosis' => 'Post-ACL physiotherapy & MRI follow-up',
                'claimed_amount' => 3200.00,
                'approved_amount' => 0.00,
                'paid_amount' => 0.00,
                'status' => 'pending_documents',
                'awaiting_alfa_action' => true,
                'submitted_at' => now()->subDays(4),
                'remarks' => 'Awaiting specialist referral letter from HR.',
            ]
        );

        EbRequest::query()->updateOrCreate(
            ['request_no' => 'EBREQ-2026-019'],
            [
                'eb_scheme_id' => $ghsScheme->id,
                'eb_member_id' => $emp1->id,
                'client_id' => $destini->id,
                'request_type' => 'guarantee_letter',
                'subject' => 'Initial GL Request – KPJ Selangor Specialist',
                'description' => 'Member scheduled for day-care endoscopy on 14 Dec 2026.',
                'priority' => 'urgent',
                'status' => 'open',
                'awaiting_alfa_action' => true,
                'requested_by' => $hrDestini?->id,
                'assigned_to' => $redha?->id,
            ]
        );

        EbBilling::query()->updateOrCreate(
            ['invoice_no' => 'EB-INV-2026-101'],
            [
                'eb_scheme_id' => $ghsScheme->id,
                'client_id' => $destini->id,
                'billing_type' => 'initial_premium',
                'billing_date' => '2026-02-01',
                'due_date' => '2026-04-02',
                'amount' => 92400.00,
                'paid_amount' => 92400.00,
                'status' => 'paid',
                'notes' => 'Annual GHS headcount billing settled.',
            ]
        );

        // Corporate Claims Tracking (all 6 workflow stages)
        $claimsData = [
            ['claim_ref' => 'CLM-2026-001', 'client_id' => $destini->id, 'policy_id' => $firePolicy->id, 'insurer_id' => $insurers['ALLIANZ']->id, 'insurer_claim_no' => 'AGIC-26-9910', 'incident_date' => '2026-12-01', 'notified_date' => '2026-12-02', 'loss_location' => 'Glenmarie Warehouse Bay 3', 'description' => 'Roller shutter & perimeter wall damaged by heavy storm gust.', 'claimant_name' => 'DESTINI BERHAD', 'adjuster_name' => 'McLarens Adjusters', 'adjuster_contact' => '03-2161 5500', 'claimed_amount' => 42000.00, 'offer_amount' => 0, 'settled_amount' => 0, 'excess_amount' => 5000.00, 'status' => 'notified', 'is_closed' => false, 'next_follow_up_date' => '2026-12-12', 'assigned_to' => $najwa?->id],
            ['claim_ref' => 'CLM-2026-002', 'client_id' => $destiniPrima->id, 'policy_id' => $policies['ALL-90821450']->id, 'insurer_id' => $insurers['ETIQA']->id, 'insurer_claim_no' => 'EGIB-26-4412', 'incident_date' => '2026-11-10', 'notified_date' => '2026-11-11', 'loss_location' => 'Subang Hangar B', 'description' => 'Accidental drop damage to hydraulic pressure test unit.', 'claimant_name' => 'DESTINI PRIMA SDN BHD', 'adjuster_name' => 'Crawford & Company', 'adjuster_contact' => '03-2711 8000', 'claimed_amount' => 68500.00, 'offer_amount' => 0, 'settled_amount' => 0, 'excess_amount' => 2500.00, 'status' => 'documents_pending', 'is_closed' => false, 'next_follow_up_date' => '2026-12-14', 'assigned_to' => $najwa?->id],
            ['claim_ref' => 'CLM-2026-003', 'client_id' => $afintra->id, 'policy_id' => $policies['CAR-2026-0091']->id, 'insurer_id' => $insurers['TAKAFUL']->id, 'insurer_claim_no' => 'STM-26-1180', 'incident_date' => '2026-10-25', 'notified_date' => '2026-10-26', 'loss_location' => 'Seksyen 23 Shah Alam', 'description' => 'Water ingress into underground cable trench during excavation.', 'claimant_name' => 'AFINTRA TECHNOLOGIES SDN BHD', 'adjuster_name' => 'Cunningham Lindsey', 'adjuster_contact' => '03-2093 9900', 'claimed_amount' => 95000.00, 'offer_amount' => 0, 'settled_amount' => 0, 'excess_amount' => 10000.00, 'status' => 'under_assessment', 'is_closed' => false, 'next_follow_up_date' => '2026-12-16', 'assigned_to' => $redha?->id],
            ['claim_ref' => 'CLM-2026-004', 'client_id' => $destini->id, 'policy_id' => $policies['PUB-44102938']->id, 'insurer_id' => $insurers['TOKIO']->id, 'insurer_claim_no' => 'TMIM-26-7721', 'incident_date' => '2026-09-04', 'notified_date' => '2026-09-05', 'loss_location' => 'Glenmarie Gate 2', 'description' => 'Third-party delivery truck mirror damaged by automated barrier arm.', 'claimant_name' => 'DESTINI BERHAD', 'claimed_amount' => 12800.00, 'offer_amount' => 7500.00, 'settled_amount' => 0, 'excess_amount' => 5000.00, 'status' => 'offer_received', 'is_closed' => false, 'next_follow_up_date' => '2026-12-11', 'assigned_to' => $najwa?->id],
            ['claim_ref' => 'CLM-2026-005', 'client_id' => $alfa->id, 'policy_id' => $policies['OFF-11029485']->id, 'insurer_id' => $insurers['ALLIANZ']->id, 'insurer_claim_no' => 'AGIC-26-3011', 'incident_date' => '2026-06-15', 'notified_date' => '2026-06-16', 'loss_location' => 'Bukit Subang Office', 'description' => 'Lightning surge damaged office NAS storage controller.', 'claimant_name' => 'ALFA RISK RESOURCES SDN BHD', 'claimed_amount' => 9400.00, 'offer_amount' => 8900.00, 'settled_amount' => 8900.00, 'excess_amount' => 500.00, 'status' => 'settled', 'is_closed' => true, 'settled_date' => '2026-08-12', 'assigned_to' => $redha?->id],
            ['claim_ref' => 'CLM-2026-006', 'client_id' => $saf->id, 'policy_id' => $policies['CYB-33018841']->id, 'insurer_id' => $insurers['CHUBB']->id, 'insurer_claim_no' => 'CHB-26-0912', 'incident_date' => '2026-05-02', 'notified_date' => '2026-05-19', 'loss_location' => 'Cyberjaya', 'description' => 'Pre-existing hardware fault wrongly notified under Cyber policy.', 'claimant_name' => 'SAF INTEGRATED SYSTEMS SDN BHD', 'claimed_amount' => 18000.00, 'offer_amount' => 0, 'settled_amount' => 0, 'excess_amount' => 15000.00, 'status' => 'rejected', 'is_closed' => true, 'remarks' => 'Outside insuring clause (hardware wear & tear exclusion).', 'assigned_to' => $najwa?->id],
        ];

        foreach ($claimsData as $claimData) {
            $claim = Claim::query()->updateOrCreate(['claim_ref' => $claimData['claim_ref']], $claimData);

            ClaimFollowUp::query()->updateOrCreate(
                ['claim_id' => $claim->id, 'follow_up_date' => $claimData['notified_date']],
                [
                    'user_id' => $claimData['assigned_to'],
                    'action_taken' => 'Claim registered and initial notification sent to insurer.',
                    'next_action_date' => $claimData['next_follow_up_date'] ?? null,
                    'notes' => 'Assigned to Alfa claims desk.',
                ]
            );
        }

        // Documents (Policies, SOC exports, Claims, EB visible_to_hr)
        Document::query()->updateOrCreate(
            ['file_path' => 'soc/DEST/FPF-27183615-SOC.pdf'],
            [
                'client_id' => $destini->id,
                'documentable_type' => Policy::class,
                'documentable_id' => $firePolicy->id,
                'category' => 'soc_pdf',
                'title' => 'Summary of Cover - Fire & Allied Perils (FPF-27183615)',
                'file_name' => 'FPF-27183615-SOC.pdf',
                'mime_type' => 'application/pdf',
                'file_size' => 245120,
                'visible_to_hr' => false,
                'storage_provider' => 'google_drive',
                'uploaded_by' => $redha?->id,
            ]
        );

        Document::query()->updateOrCreate(
            ['file_path' => 'eb/DEST/GHS-2026-Benefit-Schedule.pdf'],
            [
                'client_id' => $destini->id,
                'documentable_type' => EbScheme::class,
                'documentable_id' => $ghsScheme->id,
                'category' => 'eb_document',
                'title' => 'Destini GHS 2026 Schedule of Benefits & Panel Clinic Guide',
                'file_name' => 'GHS-2026-Benefit-Schedule.pdf',
                'mime_type' => 'application/pdf',
                'file_size' => 512400,
                'visible_to_hr' => true,
                'storage_provider' => 'google_drive',
                'uploaded_by' => $redha?->id,
            ]
        );

        Document::query()->updateOrCreate(
            ['file_path' => 'eb/DEST/GHS-2026-Broker-Commission-Workings.xlsx'],
            [
                'client_id' => $destini->id,
                'documentable_type' => EbScheme::class,
                'documentable_id' => $ghsScheme->id,
                'category' => 'eb_document',
                'title' => 'Internal GHS Renewal Pricing & Loss Ratio Workings',
                'file_name' => 'GHS-2026-Broker-Commission-Workings.xlsx',
                'mime_type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'file_size' => 84120,
                'visible_to_hr' => false,
                'storage_provider' => 'google_drive',
                'uploaded_by' => $redha?->id,
            ]
        );
    }
}
