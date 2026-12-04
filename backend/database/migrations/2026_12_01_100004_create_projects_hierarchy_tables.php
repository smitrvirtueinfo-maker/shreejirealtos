<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('name', 180);
            $table->string('slug', 200)->unique();
            $table->foreignId('builder_id')->constrained('builders')->restrictOnDelete();
            $table->foreignId('location_id')->constrained('locations')->restrictOnDelete();
            $table->string('project_type', 40)->default('Residential')->index(); // Residential, Commercial, Mixed-Use
            $table->string('status', 60)->default('Active')->index(); // Pre-Launch, Under Construction, Ready to Move
            $table->string('rera_number', 120)->nullable()->index();
            $table->string('configurations', 160)->nullable();
            $table->decimal('min_price', 15, 2)->nullable();
            $table->decimal('max_price', 15, 2)->nullable();
            $table->string('currency', 3)->default('INR');
            $table->decimal('min_area_sqft', 12, 2)->nullable();
            $table->decimal('max_area_sqft', 12, 2)->nullable();
            $table->string('tagline', 255)->nullable();
            $table->text('description')->nullable();
            $table->string('hero_image_url', 500)->nullable();
            $table->json('amenities_summary')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('has_3d_experience')->default(false);
            $table->date('possession_date')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['project_type', 'status']);
        });

        Schema::create('buildings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('code', 40);
            $table->unsignedSmallInteger('total_floors')->default(1);
            $table->string('status', 50)->default('Active');
            $table->timestamps();

            $table->unique(['project_id', 'code']);
        });

        Schema::create('floors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('building_id')->constrained('buildings')->cascadeOnDelete();
            $table->integer('floor_number');
            $table->string('label', 80);
            $table->decimal('total_area_sqft', 12, 2)->nullable();
            $table->timestamps();

            $table->unique(['building_id', 'floor_number']);
        });

        Schema::create('units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('building_id')->constrained('buildings')->cascadeOnDelete();
            $table->foreignId('floor_id')->constrained('floors')->cascadeOnDelete();
            $table->string('unit_number', 50);
            $table->string('configuration', 80); // e.g., 4 BHK, Office Suite
            $table->decimal('carpet_area_sqft', 12, 2)->nullable();
            $table->decimal('super_builtup_area_sqft', 12, 2);
            $table->decimal('price', 15, 2);
            $table->string('currency', 3)->default('INR');
            $table->string('facing', 40)->nullable();
            $table->string('availability_status', 40)->default('available')->index(); // available, reserved, sold, leased
            $table->timestamps();

            $table->unique(['floor_id', 'unit_number']);
            $table->index(['project_id', 'availability_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('units');
        Schema::dropIfExists('floors');
        Schema::dropIfExists('buildings');
        Schema::dropIfExists('projects');
    }
};
