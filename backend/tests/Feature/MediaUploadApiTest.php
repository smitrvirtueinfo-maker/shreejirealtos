<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Database\Seeders\RealEstateSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaUploadApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleAndPermissionSeeder::class, RealEstateSeeder::class]);
    }

    public function test_admin_can_upload_property_image_and_pdf_brochure(): void
    {
        Storage::fake('public');

        $admin = User::where('email', 'admin@shreejirealtors.com')->firstOrFail();
        $token = $admin->createToken('admin')->plainTextToken;
        $property = Property::firstOrFail();

        $image = UploadedFile::fake()->create('elevation.jpg', 250, 'image/jpeg');

        $this->withToken($token)
            ->post('/api/v1/admin/media/upload', [
                'file' => $image,
                'mediable_type' => 'property',
                'mediable_id' => $property->id,
                'media_type' => 'image',
                'title' => 'Front Elevation',
            ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.media_type', 'image');

        $pdf = UploadedFile::fake()->create('brochure.pdf', 500, 'application/pdf');

        $this->withToken($token)
            ->post('/api/v1/admin/media/upload', [
                'file' => $pdf,
                'mediable_type' => 'property',
                'mediable_id' => $property->id,
                'media_type' => 'pdf_brochure',
                'title' => 'Official Brochure',
            ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.media_type', 'pdf_brochure');
    }
}
