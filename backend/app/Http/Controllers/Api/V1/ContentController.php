<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Amenity;
use App\Models\BlogPost;
use App\Models\Builder;
use App\Models\Location;
use App\Models\PropertyType;
use App\Models\Testimonial;
use App\Models\WebsiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use OpenApi\Attributes as OA;

class ContentController extends Controller
{
    #[OA\Get(path: '/locations', summary: 'List Ahmedabad localities', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Locations list')])]
    public function locations(): JsonResponse
    {
        return response()->json(['data' => Location::orderBy('name')->get()]);
    }

    #[OA\Get(path: '/property-types', summary: 'List property types', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Property types')])]
    public function propertyTypes(): JsonResponse
    {
        return response()->json(['data' => PropertyType::where('is_active', true)->get()]);
    }

    #[OA\Get(path: '/amenities', summary: 'List available property amenities', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Amenities list')])]
    public function amenities(): JsonResponse
    {
        return response()->json(['data' => Amenity::orderBy('name')->get(['id', 'name', 'slug', 'category', 'icon'])]);
    }

    public function storeAmenity(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:60'],
        ]);

        $name = trim($validated['name']);
        $amenity = Amenity::firstOrCreate(
            ['slug' => Str::slug($name)],
            [
                'name' => $name,
                'category' => $validated['category'] ?? 'custom',
            ]
        );

        return response()->json(['data' => $amenity], 201);
    }

    #[OA\Get(path: '/builders', summary: 'List verified builders', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Builders list')])]
    public function builders(): JsonResponse
    {
        return response()->json(['data' => Builder::where('is_verified', true)->get()]);
    }

    #[OA\Get(path: '/blog', summary: 'List published blog posts', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Blog posts')])]
    public function blogPosts(): JsonResponse
    {
        $posts = BlogPost::where('is_published', true)->orderByDesc('published_at')->get();

        return response()->json(['data' => $posts]);
    }

    #[OA\Get(path: '/blog/{slug}', summary: 'Get blog post by slug', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Blog post')])]
    public function blogPost(string $slug): JsonResponse
    {
        $post = BlogPost::where('slug', $slug)->where('is_published', true)->firstOrFail();

        return response()->json(['data' => $post]);
    }

    #[OA\Get(path: '/testimonials', summary: 'List verified testimonials', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Testimonials')])]
    public function testimonials(): JsonResponse
    {
        return response()->json(['data' => Testimonial::where('is_verified', true)->get()]);
    }

    #[OA\Get(path: '/settings', summary: 'Get public website settings', tags: ['Reference & Content'], responses: [new OA\Response(response: 200, description: 'Settings')])]
    public function settings(): JsonResponse
    {
        return response()->json([
            'data' => WebsiteSetting::where('group', '!=', 'secrets')->get()->pluck('value', 'key'),
        ]);
    }
}
