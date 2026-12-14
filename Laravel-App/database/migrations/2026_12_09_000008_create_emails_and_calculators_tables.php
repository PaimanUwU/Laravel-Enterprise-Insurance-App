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
        Schema::create('client_email_addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('email_or_domain')->unique();
            $table->string('match_type', 16)->default('address')->index();
            $table->string('note')->nullable();
            $table->foreignId('added_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('email_inbox_messages', function (Blueprint $table) {
            $table->id();
            $table->string('external_message_id')->nullable()->unique();
            $table->string('thread_id')->nullable();
            $table->string('from_name')->nullable();
            $table->string('from_email')->index();
            $table->json('to_emails')->nullable();
            $table->json('cc_emails')->nullable();
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('stakeholder_id')->nullable()->constrained('stakeholders')->nullOnDelete();
            $table->string('sender_category', 32)->default('unregistered')->index();
            $table->string('subject');
            $table->text('body_preview')->nullable();
            $table->longText('body_text')->nullable();
            $table->longText('body_html')->nullable();
            $table->boolean('is_read')->default(false)->index();
            $table->boolean('is_claim_related')->default(false)->index();
            $table->boolean('needs_review')->default(false)->index();
            $table->unsignedSmallInteger('attachments_count')->default(0);
            $table->json('attachments_meta')->nullable();
            $table->string('ai_status', 32)->default('waiting_for_ai')->index();
            $table->text('ai_summary')->nullable();
            $table->json('ai_suggested_action')->nullable();
            $table->timestamp('received_at')->index();
            $table->timestamps();
        });

        Schema::create('client_emails', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('policy_id')->nullable()->constrained('policies')->nullOnDelete();
            $table->string('recipient_email')->index();
            $table->string('subject');
            $table->text('body')->nullable();
            $table->string('email_type', 32)->default('renewal')->index();
            $table->boolean('is_automatic')->default(false);
            $table->string('status', 32)->default('sent')->index();
            $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('sent_by_name')->nullable();
            $table->timestamp('sent_at')->index();
            $table->timestamp('replied_at')->nullable();
            $table->timestamp('bounced_at')->nullable();
            $table->string('bounce_reason')->nullable();
            $table->timestamps();
        });

        Schema::create('calculator_rates', function (Blueprint $table) {
            $table->id();
            $table->string('calculator_type', 32)->index();
            $table->string('rate_category', 32);
            $table->string('code', 64);
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('covers', 32)->nullable();
            $table->decimal('rate_percent', 8, 5)->default(0);
            $table->decimal('fixed_amount', 10, 2)->default(0);
            $table->boolean('is_recommended')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['calculator_type', 'code']);
        });

        Schema::create('calculator_estimates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('calculator_type', 32)->index();
            $table->string('property_type', 64)->nullable();
            $table->boolean('cover_building')->default(false);
            $table->boolean('cover_contents')->default(false);
            $table->decimal('building_sum_insured', 15, 2)->default(0);
            $table->decimal('contents_sum_insured', 15, 2)->default(0);
            $table->string('contents_location', 64)->nullable();
            $table->json('fine_tune_options')->nullable();
            $table->json('selected_perils')->nullable();
            $table->decimal('base_premium', 15, 2)->default(0);
            $table->decimal('perils_premium', 15, 2)->default(0);
            $table->decimal('sst_amount', 15, 2)->default(0);
            $table->decimal('stamp_duty', 10, 2)->default(10);
            $table->decimal('total_estimated_premium', 15, 2)->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('calculator_estimates');
        Schema::dropIfExists('calculator_rates');
        Schema::dropIfExists('client_emails');
        Schema::dropIfExists('email_inbox_messages');
        Schema::dropIfExists('client_email_addresses');
    }
};
