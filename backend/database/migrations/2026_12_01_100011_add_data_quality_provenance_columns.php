<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->decimal('max_price', 15, 2)->nullable()->after('price');
            $table->decimal('max_area_sqft', 12, 2)->nullable()->after('area_sqft');
            $table->string('verification_status', 40)->default('extracted')->after('is_published')->index();
            $table->string('source_url', 500)->nullable()->after('verification_status');
            $table->timestamp('extracted_at')->nullable()->after('source_url');
            $table->json('requires_verification_fields')->nullable()->after('extracted_at');
            $table->json('source_payload')->nullable()->after('requires_verification_fields');
        });

        Schema::table('builders', function (Blueprint $table) {
            $table->string('verification_status', 40)->default('extracted')->after('is_published')->index();
            $table->string('source_url', 500)->nullable()->after('verification_status');
            $table->timestamp('extracted_at')->nullable()->after('source_url');
            $table->json('source_payload')->nullable()->after('extracted_at');
        });

        Schema::table('website_settings', function (Blueprint $table) {
            $table->string('verification_status', 40)->default('verified')->after('group');
            $table->string('source_url', 500)->nullable()->after('verification_status');
            $table->timestamp('extracted_at')->nullable()->after('source_url');
        });
    }

    public function down(): void
    {
        Schema::table('website_settings', function (Blueprint $table) {
            $table->dropColumn(['verification_status', 'source_url', 'extracted_at']);
        });
        Schema::table('builders', function (Blueprint $table) {
            $table->dropColumn(['verification_status', 'source_url', 'extracted_at', 'source_payload']);
        });
        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn([
                'max_price',
                'max_area_sqft',
                'verification_status',
                'source_url',
                'extracted_at',
                'requires_verification_fields',
                'source_payload',
            ]);
        });
    }
};
