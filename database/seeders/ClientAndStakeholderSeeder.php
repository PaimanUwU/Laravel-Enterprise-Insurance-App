<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Insurer;
use App\Models\Stakeholder;
use App\Models\User;
use App\Models\WorkspaceLayout;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ClientAndStakeholderSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'alfariskresources@gmail.com'],
            [
                'name' => 'Administrator',
                'role' => 'admin',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
                'last_login_at' => now()->subHours(2),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'admin@alfa-risk.com'],
            [
                'name' => 'Administrator (Legacy)',
                'role' => 'admin',
                'status' => 'deactivated',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
            ]
        );

        $redha = User::query()->updateOrCreate(
            ['email' => 'redha@alfa-risk.com'],
            [
                'name' => 'Muhammad Redha',
                'role' => 'editor',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
                'last_login_at' => now()->subHours(5),
            ]
        );

        $najwa = User::query()->updateOrCreate(
            ['email' => 'najwa@alfa-risk.com'],
            [
                'name' => 'Nur Najwa',
                'role' => 'editor',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
                'last_login_at' => now()->subDay(),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'viewer@alfa-risk.com'],
            [
                'name' => 'Siti Aminah (Auditor)',
                'role' => 'viewer',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
            ]
        );

        $alfa = Client::query()->updateOrCreate(
            ['code' => 'ALFA'],
            [
                'name' => 'ALFA RISK RESOURCES SDN BHD',
                'client_type' => 'corporate',
                'status' => 'new_client',
                'is_group' => false,
                'registration_no' => '201801024511',
                'industry' => 'Risk Management & Insurance Consultancy',
                'person_in_charge' => 'Redha',
                'alfa_account_manager_id' => $redha->id,
                'phone' => '0187760021',
                'email' => 'redha.pandai@gmail.com',
                'address' => '7-3-40 PANGSAPURI CENDANA TAMAN BUKIT SUBANG, 40160 SHAH ALAM, SELANGOR',
                'state' => 'Selangor',
                'notes' => 'Internal pilot corporate profile.',
            ]
        );

        $destini = Client::query()->updateOrCreate(
            ['code' => 'DEST'],
            [
                'name' => 'DESTINI BERHAD',
                'client_type' => 'corporate',
                'status' => 'existing_client',
                'is_group' => true,
                'registration_no' => '200301030845',
                'industry' => 'Aerospace, Defence, Energy & Mobility Engineering',
                'person_in_charge' => 'Redha',
                'alfa_account_manager_id' => $redha->id,
                'phone' => '60 3-0000 1234',
                'email' => 'redha.pandai@gmail.com',
                'address' => 'No. 10, Jalan Jurunilai U1/20, Hicom-Glenmarie Industrial Park, 40150 Shah Alam, Selangor',
                'state' => 'Selangor',
                'notes' => 'Parent group account with aviation & engineering subsidiaries.',
            ]
        );

        $destiniPrima = Client::query()->updateOrCreate(
            ['code' => 'DEST-PRIMA'],
            [
                'name' => 'DESTINI PRIMA SDN BHD',
                'client_type' => 'corporate',
                'status' => 'existing_client',
                'parent_client_id' => $destini->id,
                'is_group' => false,
                'registration_no' => '201001018432',
                'industry' => 'Defence & Aviation Maintenance',
                'person_in_charge' => 'Amier Zulkifli',
                'alfa_account_manager_id' => $redha->id,
                'phone' => '03-5569 8820',
                'email' => 'amier@destini.example.com',
                'address' => 'Lot 14, Subang Aerospace Park, 47200 Subang, Selangor',
                'state' => 'Selangor',
            ]
        );

        $afintra = Client::query()->updateOrCreate(
            ['code' => 'AFINTRA'],
            [
                'name' => 'AFINTRA TECHNOLOGIES SDN BHD',
                'client_type' => 'corporate',
                'status' => 'new_client',
                'is_group' => false,
                'registration_no' => '201601033902',
                'industry' => 'Industrial Automation & Civil Contracting',
                'person_in_charge' => 'Farah Nadia',
                'alfa_account_manager_id' => $najwa->id,
                'phone' => '03-7845 9912',
                'email' => 'farah@afintra.example.com',
                'address' => 'Level 8, Menara Axis, Jalan 51A/223, 46100 Petaling Jaya, Selangor',
                'state' => 'Selangor',
            ]
        );

        $saf = Client::query()->updateOrCreate(
            ['code' => 'SAFIN'],
            [
                'name' => 'SAF INTEGRATED SYSTEMS SDN BHD',
                'client_type' => 'sme',
                'status' => 'existing_client',
                'is_group' => false,
                'registration_no' => '201901011209',
                'industry' => 'ICT & Systems Integration',
                'person_in_charge' => 'Redha',
                'alfa_account_manager_id' => $najwa->id,
                'phone' => '03-8322 4410',
                'email' => 'redha@saf-integrated.com.my',
                'address' => 'Block C, Shaftsbury Square, 63000 Cyberjaya, Selangor',
                'state' => 'Selangor',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'hr@destini.example.com'],
            [
                'name' => 'Aishah Rahman (Destini HR)',
                'role' => 'client_hr',
                'status' => 'active',
                'client_id' => $destini->id,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => false,
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'hr@afintra.example.com'],
            [
                'name' => 'Hafizuddin Ali (Afintra HR)',
                'role' => 'client_hr',
                'status' => 'active',
                'client_id' => $afintra->id,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'must_change_password' => true,
            ]
        );

        $insurers = [
            ['code' => 'ALLIANZ', 'name' => 'Allianz General Insurance Company (Malaysia) Berhad', 'piam_code' => 'AGIC-01', 'insurer_type' => 'general', 'contact_person' => 'Daniel Tan', 'email' => 'corporate.desk@allianz.example.com', 'phone' => '03-2264 1188', 'address' => 'Level 29, Menara Allianz Sentral, KL Sentral, 50470 Kuala Lumpur'],
            ['code' => 'ETIQA', 'name' => 'Etiqa General Insurance Berhad', 'piam_code' => 'EGIB-02', 'insurer_type' => 'general', 'contact_person' => 'Zulhilmi Razak', 'email' => 'broker.support@etiqa.example.com', 'phone' => '03-2297 3888', 'address' => 'Dataran Maybank, No. 1 Jalan Maarof, 59000 Kuala Lumpur'],
            ['code' => 'TAKAFUL', 'name' => 'Syarikat Takaful Malaysia Am Berhad', 'piam_code' => 'STMAB-03', 'insurer_type' => 'takaful_general', 'contact_person' => 'Norazlina Yusof', 'email' => 'corporate@takaful-malaysia.example.com', 'phone' => '03-2268 1984', 'address' => 'Menara Takaful Malaysia, Jalan Sultan Sulaiman, 50000 Kuala Lumpur'],
            ['code' => 'TOKIO', 'name' => 'Tokio Marine Insurans (Malaysia) Berhad', 'piam_code' => 'TMIM-04', 'insurer_type' => 'general', 'contact_person' => 'Kenneth Lim', 'email' => 'underwriting@tokiomarine.example.com', 'phone' => '03-2028 4888', 'address' => 'Level 20, Menara Hap Seng 3, 50250 Kuala Lumpur'],
            ['code' => 'CHUBB', 'name' => 'Chubb Insurance Malaysia Berhad', 'piam_code' => 'CHUBB-05', 'insurer_type' => 'general', 'contact_person' => 'Mei Ling Wong', 'email' => 'malaysia.specialty@chubb.example.com', 'phone' => '03-2058 3000', 'address' => 'Wisma Chubb, 38 Jalan Sultan Ismail, 50250 Kuala Lumpur'],
            ['code' => 'LONPAC', 'name' => 'Lonpac Insurance Bhd', 'piam_code' => 'LONPAC-06', 'insurer_type' => 'general', 'contact_person' => 'Jason Chong', 'email' => 'commercial@lonpac.example.com', 'phone' => '03-2262 8688', 'address' => 'LG Floor, Bangunan Public Bank, 6 Jalan Sultan Sulaiman, 50000 Kuala Lumpur'],
            ['code' => 'AIA', 'name' => 'AIA Bhd.', 'piam_code' => 'AIA-EB-07', 'insurer_type' => 'life', 'contact_person' => 'Sharifah Hana', 'email' => 'corporate.eb@aia.example.com', 'phone' => '03-2056 1111', 'address' => 'Menara AIA, 99 Jalan Ampang, 50450 Kuala Lumpur'],
        ];

        $insurerModels = [];
        foreach ($insurers as $insurerData) {
            $insurerModels[$insurerData['code']] = Insurer::query()->updateOrCreate(
                ['code' => $insurerData['code']],
                $insurerData
            );
        }

        foreach ([$alfa, $destini, $destiniPrima, $afintra, $saf] as $client) {
            Stakeholder::query()->updateOrCreate(
                ['type' => 'client', 'code' => $client->code],
                [
                    'name' => $client->name,
                    'client_id' => $client->id,
                    'source_label' => 'From the Client Directory',
                    'contact_person' => $client->person_in_charge,
                    'email_addresses' => $client->email,
                    'phone' => $client->phone,
                    'address' => $client->address,
                    'is_active' => true,
                ]
            );
        }

        foreach (['ALLIANZ', 'ETIQA', 'TAKAFUL', 'TOKIO', 'AIA'] as $code) {
            $insurer = $insurerModels[$code];
            Stakeholder::query()->updateOrCreate(
                ['type' => 'insurer', 'code' => $insurer->code],
                [
                    'name' => $insurer->name,
                    'insurer_id' => $insurer->id,
                    'source_label' => 'From the Insurer List',
                    'contact_person' => $insurer->contact_person,
                    'email_addresses' => $insurer->email,
                    'phone' => $insurer->phone,
                    'address' => $insurer->address,
                    'is_active' => true,
                ]
            );
        }

        Stakeholder::query()->updateOrCreate(
            ['type' => 'broker', 'code' => 'COBROKER-MY'],
            [
                'name' => 'PERDANA INSURANCE BROKERS SDN BHD',
                'source_label' => 'Co-broking Partner',
                'contact_person' => 'Hishamudin Salleh',
                'email_addresses' => 'placement@perdanabrokers.example.com',
                'phone' => '03-2161 7788',
                'address' => 'Suite 12-03, Menara HLA, Jalan Kia Peng, 50450 Kuala Lumpur',
                'is_active' => true,
            ]
        );

        Stakeholder::query()->updateOrCreate(
            ['type' => 'internal', 'code' => 'ALFA-CLAIMS'],
            [
                'name' => 'ALFA CLAIMS & LOSS ADJUSTING DESK',
                'source_label' => 'Internal Unit',
                'contact_person' => 'Nur Najwa',
                'email_addresses' => 'claims@alfa-risk.com',
                'phone' => '018-776 0021',
                'is_active' => true,
            ]
        );

        $defaultLayouts = [
            'overview' => [
                'panels' => [
                    ['id' => 'key-figures', 'type' => 'key_figures', 'col' => 1, 'row' => 1, 'w' => 1, 'h' => 1],
                    ['id' => 'renewals-60', 'type' => 'renewals_60_days', 'col' => 2, 'row' => 1, 'w' => 1, 'h' => 1],
                    ['id' => 'action-list', 'type' => 'action_list', 'col' => 1, 'row' => 2, 'w' => 1, 'h' => 1],
                    ['id' => 'risk-heat-map', 'type' => 'risk_heat_map', 'col' => 2, 'row' => 2, 'w' => 1, 'h' => 1],
                ],
            ],
            'analysis' => [
                'panels' => [
                    ['id' => 'premium-by-class', 'type' => 'premium_by_class', 'col' => 1, 'row' => 1, 'w' => 1, 'h' => 1],
                    ['id' => 'claims-summary', 'type' => 'claims_by_status', 'col' => 2, 'row' => 1, 'w' => 1, 'h' => 1],
                ],
            ],
            'editing' => [
                'panels' => [
                    ['id' => 'recent-declarations', 'type' => 'record_declarations', 'col' => 1, 'row' => 1, 'w' => 2, 'h' => 1],
                ],
            ],
        ];

        foreach ($defaultLayouts as $tabName => $config) {
            WorkspaceLayout::query()->updateOrCreate(
                ['user_id' => $admin->id, 'tab_name' => $tabName],
                ['layout_config' => $config, 'dismissed_guide' => false]
            );
        }
    }
}
