<?php

namespace Tests\Feature;

use App\Models\Builder;
use App\Models\Property;
use App\Models\PropertyType;
use App\Models\User;
use App\Models\WebsiteSetting;
use Database\Seeders\ExistingWebsiteDataSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExistingWebsiteMigrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, ExistingWebsiteDataSeeder::class]);
    }

    public function test_extracted_properties_are_unpublished_drafts_requiring_admin_approval(): void
    {
        $this->assertEquals(9, Property::count());
        $this->assertEquals(0, Property::where('is_published', true)->count());

        // Public API must NOT expose unverified draft properties
        $this->getJson('/api/v1/properties')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // Verify all 11 property categories & 15 builders (12 named partners + 3 property builders)
        $this->assertEquals(11, PropertyType::count());
        $this->assertEquals(15, Builder::count());

        // Verify company details
        $brand = WebsiteSetting::where('key', 'brand_contact')->firstOrFail();
        $this->assertEquals('+91 89808 00903', $brand->value['phone']);
        $this->assertEquals('info@shreejirealtors.com', $brand->value['email']);
    }

    public function test_admin_can_verify_and_publish_extracted_property(): void
    {
        $admin = User::factory()->create();
        $admin->roles()->attach(\App\Models\Role::where('slug', 'super-admin')->first());
        $token = $admin->createToken('admin')->plainTextToken;

        $property = Property::where('slug', 'armonia-sky')->firstOrFail();
        $this->assertEquals('pending_verification', $property->verification_status);

        $this->withToken($token)
            ->patchJson("/api/v1/admin/properties/{$property->id}/verify", [
                'verification_status' => 'published',
                'publish' => true,
            ])
            ->assertOk()
            ->assertJsonPath('verification_status', 'published')
            ->assertJsonPath('is_published', true);

        // Now it appears in public API
        $this->getJson('/api/v1/properties')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }
}
