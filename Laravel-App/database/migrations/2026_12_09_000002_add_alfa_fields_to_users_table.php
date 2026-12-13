<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 32)->default('viewer')->after('email')->index();
            $table->string('status', 32)->default('active')->after('role')->index();
            $table->foreignId('client_id')->nullable()->after('status')->constrained('clients')->nullOnDelete();
            $table->boolean('must_change_password')->default(false)->after('password');
            $table->unsignedTinyInteger('failed_login_attempts')->default(0)->after('must_change_password');
            $table->timestamp('locked_until')->nullable()->after('failed_login_attempts');
            $table->timestamp('last_login_at')->nullable()->after('locked_until');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('client_id');
            $table->dropColumn([
                'role',
                'status',
                'must_change_password',
                'failed_login_attempts',
                'locked_until',
                'last_login_at',
            ]);
        });
    }
};
