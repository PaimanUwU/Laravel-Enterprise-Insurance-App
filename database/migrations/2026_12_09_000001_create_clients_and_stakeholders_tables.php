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
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name');
            $table->string('client_type', 32)->default('corporate');
            $table->string('status', 32)->default('new_client')->index();
            $table->foreignId('parent_client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->boolean('is_group')->default(false);
            $table->string('registration_no', 64)->nullable();
            $table->string('industry')->nullable();
            $table->string('person_in_charge')->nullable();
            $table->foreignId('alfa_account_manager_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('phone', 64)->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->string('state', 64)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('insurers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name');
            $table->string('piam_code', 32)->nullable();
            $table->string('insurer_type', 32)->default('general');
            $table->string('contact_person')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 64)->nullable();
            $table->text('address')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('stakeholders', function (Blueprint $table) {
            $table->id();
            $table->string('type', 32)->index();
            $table->string('code', 32);
            $table->string('name');
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('insurer_id')->nullable()->constrained('insurers')->nullOnDelete();
            $table->string('source_label')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('email_addresses')->nullable();
            $table->string('phone', 64)->nullable();
            $table->text('address')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['type', 'code']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stakeholders');
        Schema::dropIfExists('insurers');
        Schema::dropIfExists('clients');
    }
};
