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
        Schema::create('risks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('policy_id')->nullable()->constrained('policies')->nullOnDelete();
            $table->string('risk_code', 64)->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('category', 64)->index();
            $table->unsignedTinyInteger('likelihood');
            $table->unsignedTinyInteger('impact');
            $table->unsignedTinyInteger('risk_score');
            $table->string('severity', 16)->index();
            $table->unsignedTinyInteger('residual_likelihood')->nullable();
            $table->unsignedTinyInteger('residual_impact')->nullable();
            $table->unsignedTinyInteger('residual_score')->nullable();
            $table->string('risk_owner')->nullable();
            $table->text('existing_controls')->nullable();
            $table->text('mitigation_plan')->nullable();
            $table->string('status', 32)->default('open')->index();
            $table->date('review_date')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->foreignId('policy_id')->nullable()->constrained('policies')->nullOnDelete();
            $table->string('asset_code', 64)->unique();
            $table->string('name');
            $table->string('asset_type', 64)->index();
            $table->string('location')->nullable();
            $table->decimal('recorded_value', 15, 2)->default(0);
            $table->decimal('insured_value', 15, 2)->default(0);
            $table->string('coverage_status', 32)->default('uninsured')->index();
            $table->string('review_status', 32)->default('pending_review')->index();
            $table->date('acquisition_date')->nullable();
            $table->timestamp('last_reviewed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assets');
        Schema::dropIfExists('risks');
    }
};
