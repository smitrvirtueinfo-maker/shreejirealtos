<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectAndCustomerApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_project_hierarchy_returns_buildings_floors_and_units(): void
    {
        $this->getJson('/api/v1/projects/aurelia-courtyard-residences-ambli')
            ->assertOk()
            ->assertJsonPath('data.name', 'The Aurelia Courtyard')
            ->assertJsonCount(2, 'data.buildings');

        $this->getJson('/api/v1/projects/aurelia-courtyard-residences-ambli/units')
            ->assertOk()
            ->assertJsonStructure(['project_id', 'project_name', 'currency', 'units']);
    }

    public function test_customer_can_manage_favorites_comparisons_and_recently_viewed(): void
    {
        $customer = User::where('email', 'client@shreejirealtors.com')->firstOrFail();
        $token = $customer->createToken('client')->plainTextToken;
        $property = Property::firstOrFail();

        $this->withToken($token)
            ->postJson("/api/v1/customer/favorites/{$property->id}")
            ->assertStatus(201)
            ->assertJsonPath('favorited', true);

        $this->withToken($token)
            ->postJson("/api/v1/customer/comparisons/{$property->id}")
            ->assertStatus(201)
            ->assertJsonPath('in_comparison', true);

        $this->withToken($token)
            ->postJson("/api/v1/customer/recently-viewed/{$property->id}")
            ->assertOk()
            ->assertJsonPath('recorded', true);

        $this->withToken($token)
            ->getJson('/api/v1/customer/favorites')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }
}
