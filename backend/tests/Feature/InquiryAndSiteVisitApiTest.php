<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InquiryAndSiteVisitApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_inquiry_creation_and_duplicate_spam_prevention(): void
    {
        $property = Property::firstOrFail();
        $payload = [
            'name' => 'Meera Joshi',
            'email' => 'meera.joshi@example.com',
            'phone' => '+91 98765 43210',
            'property_id' => $property->id,
            'message' => 'Interested in scheduling a private walkthrough next week.',
        ];

        $this->postJson('/api/v1/inquiries', $payload)
            ->assertStatus(201)
            ->assertJsonPath('success', true);

        // Immediate duplicate should be rejected with 422
        $this->postJson('/api/v1/inquiries', $payload)
            ->assertStatus(422);
    }

    public function test_site_visit_booking_conflict_prevention_and_reschedule(): void
    {
        $property = Property::firstOrFail();
        $slot = now()->addDays(3)->setTime(11, 0)->toIso8601String();

        $first = $this->postJson('/api/v1/site-visits', [
            'visitor_name' => 'Devansh Mehta',
            'visitor_email' => 'devansh@example.com',
            'visitor_phone' => '+91 98250 55443',
            'property_id' => $property->id,
            'scheduled_at' => $slot,
            'duration_minutes' => 60,
        ]);

        $first->assertStatus(201);
        $visitId = $first->json('data.id');

        // Overlapping slot on same property must fail
        $this->postJson('/api/v1/site-visits', [
            'visitor_name' => 'Another Visitor',
            'visitor_email' => 'other@example.com',
            'visitor_phone' => '+91 98250 55444',
            'property_id' => $property->id,
            'scheduled_at' => now()->addDays(3)->setTime(11, 30)->toIso8601String(),
            'duration_minutes' => 60,
        ])->assertStatus(422);

        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;

        $this->withToken($token)
            ->patchJson("/api/v1/site-visits/{$visitId}/reschedule", [
                'scheduled_at' => now()->addDays(4)->setTime(15, 0)->toIso8601String(),
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'rescheduled');
    }
}
