<?php

namespace Tests\Feature;

use App\Models\Location;
use App\Models\PropertyType;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PropertyApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_public_can_list_filter_search_and_view_properties(): void
    {
        $this->getJson('/api/v1/properties')
            ->assertOk()
            ->assertJsonCount(6, 'data');

        $this->getJson('/api/v1/properties/featured')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/properties?purpose=commercial')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/v1/properties/ambli-courtyard-sky-residence')
            ->assertOk()
            ->assertJsonPath('data.title', 'The Courtyard Sky Residence')
            ->assertJsonPath('data.currency', 'INR');
    }

    public function test_admin_can_create_update_and_delete_property(): void
    {
        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;

        $type = PropertyType::firstOrFail();
        $location = Location::firstOrFail();

        $create = $this->withToken($token)->postJson('/api/v1/admin/properties', [
            'title' => 'Sindhu Bhavan Sky Villa',
            'purpose' => 'sale',
            'property_type_id' => $type->id,
            'location_id' => $location->id,
            'price' => 62000000,
            'price_display' => '₹6.20 Cr',
            'bhk' => '4 BHK',
            'area_sqft' => 4500,
        ]);

        $create->assertStatus(201)->assertJsonPath('data.title', 'Sindhu Bhavan Sky Villa');
        $id = $create->json('data.id');

        $this->withToken($token)->putJson("/api/v1/admin/properties/{$id}", [
            'title' => 'Sindhu Bhavan Crown Villa',
        ])->assertOk()->assertJsonPath('data.title', 'Sindhu Bhavan Crown Villa');

        $this->withToken($token)->deleteJson("/api/v1/admin/properties/{$id}")
            ->assertOk();

        $this->assertSoftDeleted('properties', ['id' => $id]);
    }
}
