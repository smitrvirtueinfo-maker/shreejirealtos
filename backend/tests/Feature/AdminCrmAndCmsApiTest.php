<?php

namespace Tests\Feature;

use App\Models\Floor;
use App\Models\Inquiry;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminCrmAndCmsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_dashboard_returns_real_database_kpis_and_charts(): void
    {
        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonStructure([
                'kpis' => [
                    'total_properties',
                    'published_properties',
                    'draft_properties',
                    'total_projects',
                    'available_units',
                    'new_inquiries',
                    'active_leads',
                    'site_visits',
                    'converted_leads',
                ],
                'charts' => ['lead_sources', 'monthly_inquiries', 'property_categories'],
                'recent_inquiries',
                'upcoming_visits',
                'recent_activities',
            ])
            ->assertJsonPath('kpis.total_properties', 6);
    }

    public function test_role_permissions_are_enforced_on_backend(): void
    {
        $executive = User::where('email', 'executive@shreejirealtors.com')->firstOrFail();
        $execToken = $executive->createToken('exec')->plainTextToken;

        // Executive can view CRM leads
        $this->withToken($execToken)
            ->getJson('/api/v1/admin/inquiries')
            ->assertOk();

        // Executive cannot manage roles or settings or properties
        $this->withToken($execToken)
            ->getJson('/api/v1/admin/roles')
            ->assertStatus(403);

        $this->withToken($execToken)
            ->getJson('/api/v1/admin/properties')
            ->assertStatus(403);
    }

    public function test_lead_crm_pipeline_assignment_and_export(): void
    {
        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $executive = User::where('email', 'executive@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;

        $inquiry = Inquiry::create([
            'reference_code' => 'SR-TEST01',
            'name' => 'Priya Mehta',
            'email' => 'priya@example.com',
            'phone' => '+91 98250 11111',
            'message' => 'Interested in 4 BHK Ambli residence.',
            'source' => 'website',
            'status' => 'new',
        ]);

        $this->withToken($token)
            ->patchJson("/api/v1/admin/inquiries/{$inquiry->id}", [
                'status' => 'negotiation',
                'assigned_executive_id' => $executive->id,
                'internal_notes' => 'Client requested floor plan comparison.',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'negotiation')
            ->assertJsonPath('data.assigned_executive_id', $executive->id);

        $this->withToken($token)
            ->get('/api/v1/admin/inquiries/export')
            ->assertOk();
    }

    public function test_bulk_unit_creation_cms_seo_and_settings_masking(): void
    {
        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;
        $floor = Floor::firstOrFail();

        $this->withToken($token)
            ->postJson("/api/v1/admin/floors/{$floor->id}/units/bulk", [
                'units' => [
                    [
                        'unit_number' => 'BULK-101',
                        'configuration' => '4 BHK',
                        'super_builtup_area_sqft' => 4200,
                        'price' => 49000000,
                        'facing' => 'East',
                    ],
                    [
                        'unit_number' => 'BULK-102',
                        'configuration' => '4 BHK',
                        'super_builtup_area_sqft' => 4250,
                        'price' => 49500000,
                        'facing' => 'North',
                    ],
                ],
            ])
            ->assertStatus(201)
            ->assertJsonPath('count', 2);

        $this->withToken($token)
            ->putJson('/api/v1/admin/cms/sections/homepage_hero', [
                'group' => 'cms',
                'value' => ['headline' => 'Discover Spaces That Inspire Living.'],
            ])
            ->assertOk();

        $this->withToken($token)
            ->postJson('/api/v1/admin/seo', [
                'page_key' => 'home',
                'slug' => '/',
                'meta_title' => 'Shreeji Realtors | Ahmedabad Luxury Real Estate',
                'is_indexed' => true,
            ])
            ->assertOk();

        // Store secret and verify it returns masked
        $this->withToken($token)
            ->putJson('/api/v1/admin/settings', [
                'key' => 'smtp_credentials',
                'group' => 'secrets',
                'value' => ['password' => 'super-secret-smtp-key'],
            ])
            ->assertOk();

        $settingsRes = $this->withToken($token)
            ->getJson('/api/v1/admin/settings')
            ->assertOk();

        $secretEntry = collect($settingsRes->json('data'))->firstWhere('key', 'smtp_credentials');
        $this->assertEquals('••••••••', $secretEntry['value']['password']);
    }
}
