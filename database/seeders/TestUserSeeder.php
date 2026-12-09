<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TestUserSeeder extends Seeder
{
    /**
     * Seed a verified test user.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'asdf@asdf.com'],
            [
                'name' => 'Test User',
                'role' => 'admin',
                'status' => 'active',
                'email_verified_at' => now(),
                'password' => Hash::make('asdfasdf'),
                'must_change_password' => false,
            ]
        );
    }
}
