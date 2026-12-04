<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('inquiries', function (Blueprint $table) {
            $table->timestamp('follow_up_at')->nullable()->after('preferred_visit_date');
            $table->text('internal_notes')->nullable()->after('follow_up_at');
        });

        Schema::table('customers', function (Blueprint $table) {
            $table->foreignId('assigned_executive_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
        });

        Schema::table('site_visits', function (Blueprint $table) {
            $table->boolean('reminder_sent')->default(false)->after('status');
        });

        Schema::table('seo_metadata', function (Blueprint $table) {
            $table->string('page_key', 120)->nullable()->unique()->after('id');
            $table->string('slug', 200)->nullable()->after('page_key');
            $table->boolean('is_indexed')->default(true)->after('og_image_url');
        });

        Schema::table('builders', function (Blueprint $table) {
            $table->boolean('is_published')->default(true)->after('is_verified');
        });
    }

    public function down(): void
    {
        Schema::table('builders', function (Blueprint $table) {
            $table->dropColumn('is_published');
        });
        Schema::table('seo_metadata', function (Blueprint $table) {
            $table->dropColumn(['page_key', 'slug', 'is_indexed']);
        });
        Schema::table('site_visits', function (Blueprint $table) {
            $table->dropColumn('reminder_sent');
        });
        Schema::table('customers', function (Blueprint $table) {
            $table->dropConstrainedForeignId('assigned_executive_id');
        });
        Schema::table('inquiries', function (Blueprint $table) {
            $table->dropColumn(['follow_up_at', 'internal_notes']);
        });
    }
};
