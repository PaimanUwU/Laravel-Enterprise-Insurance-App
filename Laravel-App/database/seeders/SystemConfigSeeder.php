<?php

namespace Database\Seeders;

use App\Models\CalculatorRate;
use App\Models\PaymentTerm;
use App\Models\SystemFeature;
use App\Models\SystemSetting;
use Illuminate\Database\Seeder;

class SystemConfigSeeder extends Seeder
{
    public function run(): void
    {
        $features = [
            ['code' => 'MOD_CLIENTS', 'name' => 'Client Directory', 'description' => 'Client list, groups and subsidiaries; adding and editing clients.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 1],
            ['code' => 'MOD_POLICIES', 'name' => 'Insurance Policy Register', 'description' => 'Policies, renewals and reminders.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 2],
            ['code' => 'MOD_RISKS', 'name' => 'Corporate Risk Register', 'description' => 'Risk register and heat map.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 3],
            ['code' => 'MOD_ASSETS', 'name' => 'Asset Management', 'description' => 'Assets and insurance-coverage checks.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 4],
            ['code' => 'MOD_EB', 'name' => 'Employee Benefits', 'description' => 'Schemes, members, movements, EB claims, billing, documents, renewals.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 5],
            ['code' => 'MOD_CLAIMS', 'name' => 'Claims Tracking', 'description' => 'Claims register and follow-ups.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 6],
            ['code' => 'MOD_PAYMENTS', 'name' => 'Premium Payments', 'description' => 'Premium payment tracking and payment terms.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 7],
            ['code' => 'MOD_REPORTS', 'name' => 'Management Reports', 'description' => 'Portfolio reports.', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 8],
            ['code' => 'MOD_DECL', 'name' => 'Record Declarations', 'description' => 'The declarations log page (declarations are still recorded).', 'category' => 'modules', 'is_enabled' => true, 'sort_order' => 9],
            ['code' => 'MOD_CALC', 'name' => 'Insurance Calculators', 'description' => 'Premium estimators (Home Insurance first). Worked out in Malaysia PIAM tariff rates.', 'category' => 'tools', 'is_enabled' => true, 'sort_order' => 10],
            ['code' => 'MOD_EMAIL_INBOX', 'name' => 'Email Inbox & Client Emails', 'description' => 'Shared email inbox triage, client email registry, and automatic reminders.', 'category' => 'email', 'is_enabled' => true, 'sort_order' => 11],
            ['code' => 'MOD_PDPA', 'name' => 'PDPA Centre', 'description' => 'Consent records, 7-year retention review, find & erase, and access log.', 'category' => 'compliance', 'is_enabled' => true, 'sort_order' => 12],
            ['code' => 'AI_ASSISTANT', 'name' => 'AI Assistant', 'description' => 'In-app AI assistant and automated email inbox classification.', 'category' => 'ai', 'is_enabled' => false, 'sort_order' => 13],
        ];

        foreach ($features as $feature) {
            SystemFeature::query()->updateOrCreate(['code' => $feature['code']], $feature);
        }

        $settings = [
            ['group' => 'reminders', 'key' => 'CLIENT_REMINDER_DAYS', 'value' => '30', 'value_type' => 'integer', 'is_encrypted' => false, 'description' => 'Days before policy expiry to send renewal reminders.'],
            ['group' => 'reminders', 'key' => 'PREMIUM_REMINDER_DAYS', 'value' => '14', 'value_type' => 'integer', 'is_encrypted' => false, 'description' => 'Days before payment deadline to send premium reminders.'],
            ['group' => 'reminders', 'key' => 'DAILY_REMINDER_ENABLED', 'value' => 'true', 'value_type' => 'boolean', 'is_encrypted' => false, 'description' => 'Send daily summary reminder email to staff.'],
            ['group' => 'reminders', 'key' => 'DAILY_REMINDER_TIME', 'value' => '08:00', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'Daily reminder schedule time (MYT).'],
            ['group' => 'reminders', 'key' => 'DAILY_REMINDER_RECIPIENTS', 'value' => 'alfariskresources@gmail.com', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'Comma-separated staff email recipients for daily reminder.'],
            ['group' => 'compliance', 'key' => 'PDPA_RETENTION_YEARS', 'value' => '7', 'value_type' => 'integer', 'is_encrypted' => false, 'description' => 'Statutory record retention period in years.'],
            ['group' => 'ai', 'key' => 'AI_SERVICE', 'value' => 'openai', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'AI provider (openai, groq, openrouter, ollama).'],
            ['group' => 'ai', 'key' => 'AI_RUNS_FROM', 'value' => 'server', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'Execution mode: server or browser.'],
            ['group' => 'ai', 'key' => 'AI_BASE_URL', 'value' => 'https://api.openai.com/v1', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'OpenAI-compatible base URL.'],
            ['group' => 'ai', 'key' => 'AI_MODEL', 'value' => 'gpt-4o-mini', 'value_type' => 'string', 'is_encrypted' => false, 'description' => 'Model identifier used for assistant & triage.'],
            ['group' => 'ai', 'key' => 'AI_REQUESTS_PER_HOUR', 'value' => '60', 'value_type' => 'integer', 'is_encrypted' => false, 'description' => 'Per-user hourly rate limit for AI requests.'],
        ];

        foreach ($settings as $setting) {
            SystemSetting::query()->updateOrCreate(['key' => $setting['key']], $setting);
        }

        $paymentTerms = [
            ['insurance_class' => 'Fire & Allied Perils', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'All Risks', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Consequential Loss', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Public Liability', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Contractors\' All Risk', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Workmen\'s Compensation', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Marine Cargo', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Cyber Liability', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Employee Benefits - GHS', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Employee Benefits - GTL', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Group Personal Accident', 'term_type' => 'premium_warranty', 'days' => 60, 'notes' => 'Standard 60-day Premium Warranty'],
            ['insurance_class' => 'Motor', 'term_type' => 'cash_before_cover', 'days' => 7, 'notes' => 'Cash Before Cover with 7-day working grace period'],
        ];

        foreach ($paymentTerms as $term) {
            PaymentTerm::query()->updateOrCreate(['insurance_class' => $term['insurance_class']], $term);
        }

        $rates = [
            ['calculator_type' => 'home', 'rate_category' => 'base_construction', 'code' => 'HOUSEOWNER_CLASS_1A', 'name' => 'Houseowner (Building) – Class 1A Brick & Tile', 'description' => 'PIAM Revised Fire Tariff 2.0 residential building base rate', 'covers' => 'Building', 'rate_percent' => 0.13200, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 1],
            ['calculator_type' => 'home', 'rate_category' => 'base_construction', 'code' => 'HOUSEHOLDER_CONTENTS', 'name' => 'Householder (Contents) – Standard Residential', 'description' => 'PIAM Revised Fire Tariff 2.0 household contents base rate', 'covers' => 'Contents', 'rate_percent' => 0.35000, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 2],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_FLOOD', 'name' => 'Flood', 'description' => 'Water overflowing from rivers, drains or the sea.', 'covers' => 'Both', 'rate_percent' => 0.08600, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 3],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_RSMD', 'name' => 'Riot, strike & malicious damage', 'description' => 'Damage by rioters, strikers or someone acting on purpose.', 'covers' => 'Both', 'rate_percent' => 0.01000, 'fixed_amount' => 0, 'is_recommended' => true, 'is_active' => true, 'sort_order' => 4],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_IMPACT', 'name' => 'Impact damage', 'description' => 'A vehicle or animal hitting the house, wall or gate.', 'covers' => 'Building', 'rate_percent' => 0.00400, 'fixed_amount' => 0, 'is_recommended' => true, 'is_active' => true, 'sort_order' => 5],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_BURST_PIPE', 'name' => 'Bursting / overflowing water tanks, apparatus & pipes', 'description' => 'Leaks and bursts of tanks and pipes. Higher rate above 5 storeys.', 'covers' => 'Both', 'rate_percent' => 0.00500, 'fixed_amount' => 0, 'is_recommended' => true, 'is_active' => true, 'sort_order' => 6],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_STORM', 'name' => 'Storm & tempest', 'description' => 'Strong wind and rain storms, including roofs blown off.', 'covers' => 'Both', 'rate_percent' => 0.01500, 'fixed_amount' => 0, 'is_recommended' => true, 'is_active' => true, 'sort_order' => 7],
            ['calculator_type' => 'home', 'rate_category' => 'addon_peril', 'code' => 'PERIL_TREES', 'name' => 'Falling trees or branches', 'description' => 'Damage by falling trees or branches and objects.', 'covers' => 'Both', 'rate_percent' => 0.01000, 'fixed_amount' => 0, 'is_recommended' => true, 'is_active' => true, 'sort_order' => 8],
            ['calculator_type' => 'home', 'rate_category' => 'stamp_duty', 'code' => 'STAMP_DUTY', 'name' => 'Malaysian Stamp Duty', 'description' => 'Flat statutory stamp duty per policy.', 'covers' => 'Both', 'rate_percent' => 0.00000, 'fixed_amount' => 10.00, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 9],
            ['calculator_type' => 'home', 'rate_category' => 'sst', 'code' => 'SERVICE_TAX_SST', 'name' => 'Service Tax (SST)', 'description' => '8% Service Tax applicable on commercial / non-individual policies.', 'covers' => 'Both', 'rate_percent' => 8.00000, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 10],
            ['calculator_type' => 'fire', 'rate_category' => 'base_construction', 'code' => 'FIRE_COMMERCIAL_1A', 'name' => 'Commercial Building / Warehouse – Class 1A', 'description' => 'PIAM Revised Fire Tariff 2.0 commercial & industrial base rate.', 'covers' => 'Building', 'rate_percent' => 0.19500, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 1],
            ['calculator_type' => 'all_risks', 'rate_category' => 'base_construction', 'code' => 'ALL_RISKS_STD', 'name' => 'Commercial All Risks – Equipment & Portable Assets', 'description' => 'Standard all-risks rate for office & field equipment.', 'covers' => 'Contents', 'rate_percent' => 0.45000, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 1],
            ['calculator_type' => 'consequential_loss', 'rate_category' => 'base_construction', 'code' => 'CL_12M', 'name' => 'Consequential Loss – 12 Months Indemnity Period', 'description' => 'Business interruption gross profit coverage.', 'covers' => 'Both', 'rate_percent' => 0.16500, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 1],
            ['calculator_type' => 'car', 'rate_category' => 'base_construction', 'code' => 'CAR_CIVIL_WORKS', 'name' => 'Contractors\' All Risk – Civil & Building Works', 'description' => 'Contract works plus third-party liability section.', 'covers' => 'Both', 'rate_percent' => 0.28000, 'fixed_amount' => 0, 'is_recommended' => false, 'is_active' => true, 'sort_order' => 1],
        ];

        foreach ($rates as $rate) {
            CalculatorRate::query()->updateOrCreate(
                ['calculator_type' => $rate['calculator_type'], 'code' => $rate['code']],
                $rate
            );
        }
    }
}
