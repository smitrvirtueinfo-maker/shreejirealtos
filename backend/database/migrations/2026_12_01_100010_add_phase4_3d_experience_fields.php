<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('three_d_assets', function (Blueprint $table) {
            $table->foreignId('building_id')->nullable()->after('modelable_id')->constrained('buildings')->nullOnDelete();
            $table->json('hotspots')->nullable()->after('poster_url');
            $table->boolean('is_demo_model')->default(true)->after('is_active');
        });

        Schema::table('virtual_tours', function (Blueprint $table) {
            $table->json('scenes')->nullable()->after('thumbnail_url');
            $table->json('hotspots')->nullable()->after('scenes');
        });
    }

    public function down(): void
    {
        Schema::table('virtual_tours', function (Blueprint $table) {
            $table->dropColumn(['scenes', 'hotspots']);
        });
        Schema::table('three_d_assets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('building_id');
            $table->dropColumn(['hotspots', 'is_demo_model']);
        });
    }
};
