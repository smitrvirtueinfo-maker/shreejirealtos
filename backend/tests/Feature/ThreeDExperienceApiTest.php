<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ThreeDAsset;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ThreeDExperienceApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_public_3d_experience_returns_buildings_floors_units_without_private_data(): void
    {
        $res = $this->getJson('/api/v1/3d-experience/aurelia-courtyard-residences-ambli');

        $res->assertOk()
            ->assertJsonPath('data.name', 'The Aurelia Courtyard')
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'slug',
                    'name',
                    'buildings' => [
                        ['id', 'name', 'code', 'floors'],
                    ],
                    'floor_plans',
                    'three_d_assets',
                    'virtual_tours',
                ],
            ]);

        // Ensure no private customer/sales data is exposed
        $jsonString = $res->getContent();
        $this->assertStringNotContainsString('customer_id', $jsonString);
        $this->assertStringNotContainsString('buyer_email', $jsonString);
    }

    public function test_admin_can_publish_unpublish_3d_asset_and_create_virtual_tour(): void
    {
        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;

        $asset = ThreeDAsset::firstOrFail();
        $this->withToken($token)
            ->patchJson("/api/v1/admin/3d-assets/{$asset->id}", [
                'is_active' => false,
                'hotspots' => [['label' => 'Main Courtyard', 'position' => [0, 2, 0]]],
            ])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $project = Project::firstOrFail();
        $this->withToken($token)
            ->postJson('/api/v1/admin/virtual-tours', [
                'project_id' => $project->id,
                'title' => 'Penthouse 360 Tour',
                'tour_url' => '/images/residential-sanctuary.jpg',
                'provider' => 'panorama',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.title', 'Penthouse 360 Tour');
    }
}
