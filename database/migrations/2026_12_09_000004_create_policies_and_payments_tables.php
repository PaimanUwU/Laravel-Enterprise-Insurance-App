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
        Schema::create('policies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('insurer_id')->nullable()->constrained('insurers')->nullOnDelete();
            $table->foreignId('account_manager_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('policy_number', 64)->unique();
            $table->string('insurance_class', 64)->index();
            $table->string('piam_code', 32)->nullable();
            $table->boolean('is_eb_policy')->default(false)->index();
            $table->string('status', 32)->default('active')->index();
            $table->date('inception_date');
            $table->date('expiry_date')->index();
            $table->decimal('sum_insured', 15, 2)->default(0);
            $table->decimal('annual_premium', 15, 2)->default(0);
            $table->decimal('sst_amount', 15, 2)->default(0);
            $table->decimal('stamp_duty', 10, 2)->default(0);
            $table->decimal('total_payable', 15, 2)->default(0);
            $table->decimal('commission_rate', 5, 2)->default(0);
            $table->decimal('commission_amount', 15, 2)->default(0);
            $table->text('excess_details')->nullable();
            $table->string('location_risk')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('payment_term_type', 32)->default('premium_warranty');
            $table->unsignedSmallInteger('payment_term_days')->default(60);
            $table->date('payment_due_date')->nullable()->index();
            $table->string('payment_status', 32)->default('unpaid')->index();
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->boolean('auto_reminder_enabled')->default(false);
            $table->string('reminder_status', 32)->default('none');
            $table->timestamp('last_reminded_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('policy_soc_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('policy_id')->constrained('policies')->cascadeOnDelete();
            $table->string('section_name');
            $table->text('risk_description');
            $table->string('location')->nullable();
            $table->decimal('sum_insured', 15, 2)->default(0);
            $table->decimal('rate_percent', 8, 4)->nullable();
            $table->decimal('premium', 15, 2)->default(0);
            $table->string('excess')->nullable();
            $table->string('piam_code', 32)->nullable();
            $table->text('clauses')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('premium_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('policy_id')->constrained('policies')->cascadeOnDelete();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('reference_no', 64)->unique();
            $table->date('payment_date')->index();
            $table->decimal('amount', 15, 2);
            $table->string('payment_method', 32)->default('bank_transfer');
            $table->string('insurer_receipt_no', 64)->nullable();
            $table->string('status', 32)->default('recorded')->index();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('premium_payments');
        Schema::dropIfExists('policy_soc_items');
        Schema::dropIfExists('policies');
    }
};
