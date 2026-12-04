<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_customer_can_register_login_and_fetch_profile(): void
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Karan Shah',
            'email' => 'karan.shah@example.com',
            'phone' => '+91 98250 99887',
            'password' => 'SecurePass2026',
            'password_confirmation' => 'SecurePass2026',
        ]);

        $register->assertStatus(201)
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'roles']]);

        $token = $register->json('token');

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'karan.shah@example.com');

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk();
    }

    public function test_customer_cannot_access_admin_login_or_admin_routes(): void
    {
        $user = User::factory()->create(['password' => bcrypt('Pass1234!')]);
        $customerRole = Role::where('slug', 'customer')->first();
        $user->roles()->attach($customerRole);

        $this->postJson('/api/v1/auth/admin/login', [
            'email' => $user->email,
            'password' => 'Pass1234!',
        ])->assertStatus(403);

        $token = $user->createToken('test')->plainTextToken;
        $this->withToken($token)
            ->getJson('/api/v1/admin/inquiries')
            ->assertStatus(403);
    }
}
