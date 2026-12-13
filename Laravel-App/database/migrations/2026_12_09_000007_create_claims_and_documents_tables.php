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
        Schema::create('claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('policy_id')->constrained('policies')->cascadeOnDelete();
            $table->foreignId('insurer_id')->nullable()->constrained('insurers')->nullOnDelete();
            $table->string('claim_ref', 64)->unique();
            $table->string('insurer_claim_no', 64)->nullable();
            $table->date('incident_date');
            $table->date('notified_date');
            $table->string('loss_location')->nullable();
            $table->text('description');
            $table->string('claimant_name')->nullable();
            $table->string('adjuster_name')->nullable();
            $table->string('adjuster_contact')->nullable();
            $table->decimal('claimed_amount', 15, 2)->default(0);
            $table->decimal('offer_amount', 15, 2)->default(0);
            $table->decimal('settled_amount', 15, 2)->default(0);
            $table->decimal('excess_amount', 15, 2)->default(0);
            $table->string('status', 32)->default('notified')->index();
            $table->boolean('is_closed')->default(false)->index();
            $table->date('next_follow_up_date')->nullable();
            $table->date('settled_date')->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('claim_follow_ups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('claim_id')->constrained('claims')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('follow_up_date');
            $table->string('action_taken');
            $table->date('next_action_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->constrained('clients')->cascadeOnDelete();
            $table->morphs('documentable');
            $table->string('category', 32)->index();
            $table->string('title');
            $table->string('file_name');
            $table->string('file_path');
            $table->string('mime_type', 128)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->boolean('visible_to_hr')->default(false)->index();
            $table->string('storage_provider', 32)->default('local');
            $table->string('external_file_id')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
        Schema::dropIfExists('claim_follow_ups');
        Schema::dropIfExists('claims');
    }
};
