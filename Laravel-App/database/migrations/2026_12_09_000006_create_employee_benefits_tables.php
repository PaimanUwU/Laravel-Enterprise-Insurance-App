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
        Schema::create('eb_schemes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('policy_id')->nullable()->constrained('policies')->nullOnDelete();
            $table->foreignId('insurer_id')->nullable()->constrained('insurers')->nullOnDelete();
            $table->string('scheme_code', 64)->unique();
            $table->string('name');
            $table->string('scheme_type', 32)->index();
            $table->string('policy_number', 64)->nullable();
            $table->date('period_start');
            $table->date('period_end')->index();
            $table->decimal('annual_premium', 15, 2)->default(0);
            $table->string('status', 32)->default('active')->index();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('eb_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eb_scheme_id')->constrained('eb_schemes')->cascadeOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('principal_member_id')->nullable()->constrained('eb_members')->nullOnDelete();
            $table->string('employee_id_no', 64)->nullable();
            $table->string('full_name');
            $table->text('nric_encrypted')->nullable();
            $table->string('nric_last4', 4)->nullable();
            $table->string('relationship', 32)->default('employee')->index();
            $table->date('date_of_birth')->nullable();
            $table->string('gender', 16)->nullable();
            $table->string('plan_category', 64)->nullable();
            $table->decimal('sum_assured', 15, 2)->default(0);
            $table->date('effective_date');
            $table->date('termination_date')->nullable();
            $table->string('status', 32)->default('active')->index();
            $table->string('email')->nullable();
            $table->string('phone', 64)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('eb_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eb_scheme_id')->constrained('eb_schemes')->cascadeOnDelete();
            $table->foreignId('eb_member_id')->nullable()->constrained('eb_members')->nullOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('movement_type', 32)->index();
            $table->string('member_name');
            $table->date('effective_date');
            $table->json('details')->nullable();
            $table->string('status', 32)->default('submitted')->index();
            $table->boolean('awaiting_alfa_action')->default(true)->index();
            $table->foreignId('requested_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('processed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('eb_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eb_scheme_id')->constrained('eb_schemes')->cascadeOnDelete();
            $table->foreignId('eb_member_id')->constrained('eb_members')->cascadeOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('claim_no', 64)->unique();
            $table->string('claim_type', 32)->index();
            $table->date('admission_date')->nullable();
            $table->date('discharge_date')->nullable();
            $table->string('hospital_clinic')->nullable();
            $table->string('diagnosis')->nullable();
            $table->decimal('claimed_amount', 15, 2)->default(0);
            $table->decimal('approved_amount', 15, 2)->default(0);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->string('status', 32)->default('submitted')->index();
            $table->boolean('awaiting_alfa_action')->default(true)->index();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('settled_at')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('eb_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eb_scheme_id')->nullable()->constrained('eb_schemes')->nullOnDelete();
            $table->foreignId('eb_member_id')->nullable()->constrained('eb_members')->nullOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('request_no', 64)->unique();
            $table->string('request_type', 32)->index();
            $table->string('subject');
            $table->text('description')->nullable();
            $table->string('priority', 16)->default('normal');
            $table->string('status', 32)->default('open')->index();
            $table->boolean('awaiting_alfa_action')->default(true)->index();
            $table->foreignId('requested_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('eb_billings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eb_scheme_id')->constrained('eb_schemes')->cascadeOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('invoice_no', 64)->unique();
            $table->string('billing_type', 32);
            $table->date('billing_date');
            $table->date('due_date');
            $table->decimal('amount', 15, 2)->default(0);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->string('status', 32)->default('pending')->index();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eb_billings');
        Schema::dropIfExists('eb_requests');
        Schema::dropIfExists('eb_claims');
        Schema::dropIfExists('eb_movements');
        Schema::dropIfExists('eb_members');
        Schema::dropIfExists('eb_schemes');
    }
};
