<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

test('all alpha tech 360i pages render for authenticated users', function (string $uri) {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $response = $this->actingAs($user)->get($uri);

    $response->assertOk();
})->with([
    '/dashboard',
    '/dashboard?client=DEST',
    '/clients',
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
    '/client-emails',
    '/client-email-addresses',
    '/stakeholders',
    '/pdpa',
    '/team',
    '/system-status',
    '/assistant',
]);

test('authenticated user can chat with assistant and delete history', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::query()->where('email', 'alfariskresources@gmail.com')->firstOrFail();

    $this->actingAs($user)
        ->post('/assistant/messages', ['message' => 'Show policies expiring in 30 days'])
        ->assertRedirect();

    $conversation = App\Models\AssistantConversation::query()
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
