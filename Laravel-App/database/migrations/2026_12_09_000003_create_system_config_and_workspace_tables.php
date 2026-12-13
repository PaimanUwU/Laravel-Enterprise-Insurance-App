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
        Schema::create('system_features', function (Blueprint $table) {
            $table->id();
            $table->string('code', 64)->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('category', 32)->default('modules')->index();
            $table->boolean('is_enabled')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('system_settings', function (Blueprint $table) {
            $table->id();
            $table->string('group', 64)->index();
            $table->string('key', 128)->unique();
            $table->text('value')->nullable();
            $table->string('value_type', 32)->default('string');
            $table->boolean('is_encrypted')->default(false);
            $table->string('description')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('payment_terms', function (Blueprint $table) {
            $table->id();
            $table->string('insurance_class')->unique();
            $table->string('term_type', 32)->default('premium_warranty');
            $table->unsignedSmallInteger('days')->default(60);
            $table->string('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('workspace_layouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('tab_name', 64);
            $table->json('layout_config');
            $table->boolean('dismissed_guide')->default(false);
            $table->timestamps();

            $table->unique(['user_id', 'tab_name']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('workspace_layouts');
        Schema::dropIfExists('payment_terms');
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('system_features');
    }
};
