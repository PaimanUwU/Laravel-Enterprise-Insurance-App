<?php

use App\Models\AssistantConversation;
use App\Models\Client;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('all alpha tech 360i pages render for authenticated users', function (string $uri) {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $response = $this->actingAs($user)->get($uri);

    $response->assertOk();
})->with([
    '/dashboard',
    '/dashboard?client=DEST',
    '/businesses',
    '/businesses/DEST',
    '/policies',
    '/risks',
    '/assets',
    '/employee-benefits',
    '/claims',
    '/payments',
    '/reports',
    '/declarations',
    '/calculators',
    '/inbox',
    '/pdpa',
    '/team',
    '/system-status',
    '/assistant',
]);

test('a business can be registered under a parent company', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();
    $parent = Client::query()->where('code', 'DEST')->firstOrFail();

    $this->actingAs($user)
        ->post('/businesses', [
            'name' => 'Destini Energy Sdn Bhd',
            'registration_no' => '202601234567',
            'parent_client_id' => $parent->id,
            'industry' => 'Energy',
            'address' => 'No. 10, Jalan Jurunilai U1/20, Shah Alam, Selangor',
            'person_in_charge' => 'Redha',
            'email' => 'contact@destini-energy.example.com',
            'phone' => '+60 3 1234 5678',
        ])
        ->assertRedirect();

    $business = Client::query()->where('name', 'Destini Energy Sdn Bhd')->firstOrFail();

    expect($business->parent_client_id)->toBe($parent->id)
        ->and($business->industry)->toBe('Energy')
        ->and($business->status)->toBe('new_client');
});

test('authenticated user can chat with assistant and delete history', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $this->actingAs($user)
        ->post('/assistant/messages', ['message' => 'Show policies expiring in 30 days'])
        ->assertRedirect();

    $conversation = AssistantConversation::query()
        ->where('user_id', $user->id)
        ->latest('id')
        ->firstOrFail();

    expect($conversation->messages)->toHaveCount(2);

    $this->actingAs($user)
        ->delete("/assistant/{$conversation->id}")
        ->assertRedirect('/assistant');
});

test('workspace route redirects cleanly to unified dashboard', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $this->actingAs($user)
        ->get('/workspace')
        ->assertRedirect('/dashboard');
});

test('authenticated user can save customized dashboard layout', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $response = $this->actingAs($user)->post('/dashboard/layout', [
        'tab_name' => 'dashboard_overview',
        'panels' => [
            ['id' => 'w-kpi', 'type' => 'kpi_grid', 'span' => 12],
            ['id' => 'w-ren', 'type' => 'renewals_60_days', 'span' => 6],
            ['id' => 'w-decl', 'type' => 'recent_declarations', 'span' => 6],
        ],
        'dismissed_guide' => true,
    ]);

    $response->assertRedirect();
});
