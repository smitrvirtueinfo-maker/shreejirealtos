<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('property_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->string('category', 40)->default('residential')->index(); // residential, commercial
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('slug', 140)->unique();
            $table->string('corridor', 120)->nullable();
            $table->string('city', 80)->default('Ahmedabad')->index();
            $table->string('state', 80)->default('Gujarat');
            $table->string('country', 80)->default('India');
            $table->string('pincode', 12)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->text('profile')->nullable();
            $table->string('image_url', 500)->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('amenities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->string('category', 60)->default('lifestyle')->index();
            $table->string('icon', 60)->nullable();
            $table->timestamps();
        });

        Schema::create('builders', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 170)->unique();
            $table->string('rera_registration_no', 120)->nullable()->index();
            $table->string('website', 255)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('logo_url', 500)->nullable();
            $table->unsignedSmallInteger('established_year')->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_verified')->default(false)->index();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('builders');
        Schema::dropIfExists('amenities');
        Schema::dropIfExists('locations');
        Schema::dropIfExists('property_types');
    }
};
