<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('purpose', 30)->index(); // sale, rent, commercial
            $table->foreignId('property_type_id')->constrained('property_types')->restrictOnDelete();
            $table->foreignId('location_id')->constrained('locations')->restrictOnDelete();
            $table->foreignId('builder_id')->nullable()->constrained('builders')->nullOnDelete();
            $table->foreignId('project_id')->nullable()->constrained('projects')->nullOnDelete();
            $table->foreignId('unit_id')->nullable()->constrained('units')->nullOnDelete();

            $table->decimal('price', 15, 2)->nullable()->index();
            $table->string('price_display', 120)->nullable();
            $table->string('currency', 3)->default('INR');
            $table->string('bhk', 40)->nullable()->index();
            $table->decimal('area_sqft', 12, 2)->index();
            $table->decimal('carpet_area_sqft', 12, 2)->nullable();
            $table->string('availability_status', 60)->default('available')->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('is_published')->default(true)->index();
            $table->string('rera_number', 120)->nullable();

            $table->string('hero_image_url', 500)->nullable();
            $table->text('summary')->nullable();
            $table->longText('description')->nullable();
            $table->json('specifications')->nullable();

            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['purpose', 'is_published', 'is_featured']);
            $table->index(['location_id', 'property_type_id']);
        });

        Schema::create('property_amenity', function (Blueprint $table) {
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->foreignId('amenity_id')->constrained('amenities')->cascadeOnDelete();
            $table->primary(['property_id', 'amenity_id']);
        });

        Schema::create('property_media', function (Blueprint $table) {
            $table->id();
            $table->morphs('mediable'); // Property or Project
            $table->string('media_type', 40)->index(); // image, video, pdf_brochure, panorama
            $table->string('disk', 40)->default('public');
            $table->string('path', 500);
            $table->string('url', 600);
            $table->string('title', 160)->nullable();
            $table->string('mime_type', 120)->nullable();
            $table->unsignedBigInteger('size_bytes')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        Schema::create('floor_plans', function (Blueprint $table) {
            $table->id();
            $table->morphs('plannable'); // Property or Project
            $table->string('label', 150);
            $table->decimal('area_sqft', 12, 2);
            $table->string('configuration', 255);
            $table->string('image_url', 500)->nullable();
            $table->string('pdf_url', 500)->nullable();
            $table->text('notes')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('three_d_assets', function (Blueprint $table) {
            $table->id();
            $table->morphs('modelable'); // Property or Project
            $table->string('title', 160);
            $table->string('format', 20)->default('glb'); // glb, gltf
            $table->string('disk', 40)->default('public');
            $table->string('file_path', 500);
            $table->string('file_url', 600);
            $table->string('poster_url', 500)->nullable();
            $table->unsignedBigInteger('size_bytes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('virtual_tours', function (Blueprint $table) {
            $table->id();
            $table->morphs('tourable'); // Property or Project
            $table->string('title', 160);
            $table->string('provider', 60)->default('panorama'); // matterport, panorama, custom
            $table->string('tour_url', 600);
            $table->string('thumbnail_url', 500)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('virtual_tours');
        Schema::dropIfExists('three_d_assets');
        Schema::dropIfExists('floor_plans');
        Schema::dropIfExists('property_media');
        Schema::dropIfExists('property_amenity');
        Schema::dropIfExists('properties');
    }
};
