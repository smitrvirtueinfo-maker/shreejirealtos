<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\PropertyMedia;
use App\Models\SeoMetadata;
use App\Models\Testimonial;
use App\Models\ThreeDAsset;
use App\Models\WebsiteSetting;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminCmsController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function blogs(): JsonResponse
    {
        return response()->json(['data' => BlogPost::latest()->get()]);
    }

    public function storeBlog(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'read_time' => ['nullable', 'string', 'max:30'],
            'excerpt' => ['required', 'string', 'max:1000'],
            'sections' => ['required', 'array', 'min:1'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $validated['slug'] = Str::slug($validated['title']) . '-' . Str::lower(Str::random(4));
        $validated['author_id'] = $request->user()->id;
        $validated['published_at'] = ($validated['is_published'] ?? true) ? now() : null;

        $post = BlogPost::create($validated);
        $this->auditLog->record('cms.blog_created', $post);

        return response()->json(['data' => $post], 201);
    }

    public function updateBlog(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'category' => ['sometimes', 'string', 'max:80'],
            'excerpt' => ['sometimes', 'string', 'max:1000'],
            'sections' => ['sometimes', 'array'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $post->update($validated);
        $this->auditLog->record('cms.blog_updated', $post);

        return response()->json(['data' => $post->fresh()]);
    }

    public function deleteBlog(int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $post->delete();
        return response()->json(['message' => 'Blog post deleted.']);
    }

    public function testimonials(): JsonResponse
    {
        return response()->json(['data' => Testimonial::latest()->get()]);
    }

    public function storeTestimonial(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'client_name' => ['required', 'string', 'max:120'],
            'context' => ['required', 'string', 'max:160'],
            'quote' => ['required', 'string', 'max:1000'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'is_verified' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
        ]);

        $item = Testimonial::create($validated);
        return response()->json(['data' => $item], 201);
    }

    public function updateTestimonial(Request $request, int $id): JsonResponse
    {
        $item = Testimonial::findOrFail($id);
        $item->update($request->validate([
            'client_name' => ['sometimes', 'string', 'max:120'],
            'context' => ['sometimes', 'string', 'max:160'],
            'quote' => ['sometimes', 'string', 'max:1000'],
            'is_verified' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
        ]));

        return response()->json(['data' => $item->fresh()]);
    }

    public function deleteTestimonial(int $id): JsonResponse
    {
        Testimonial::findOrFail($id)->delete();
        return response()->json(['message' => 'Testimonial deleted.']);
    }

    public function sections(): JsonResponse
    {
        return response()->json([
            'data' => WebsiteSetting::where('group', 'cms')->orWhere('group', 'contact')->get(),
        ]);
    }

    public function upsertSection(Request $request, string $key): JsonResponse
    {
        $validated = $request->validate([
            'value' => ['required', 'array'],
            'group' => ['nullable', 'string', 'max:60'],
        ]);

        $setting = WebsiteSetting::updateOrCreate(
            ['key' => $key],
            ['value' => $validated['value'], 'group' => $validated['group'] ?? 'cms']
        );

        $this->auditLog->record('cms.section_updated', $setting);

        return response()->json(['data' => $setting]);
    }

    public function seoList(): JsonResponse
    {
        return response()->json(['data' => SeoMetadata::latest()->get()]);
    }

    public function upsertSeo(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page_key' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:200'],
            'meta_title' => ['nullable', 'string', 'max:180'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'canonical_url' => ['nullable', 'string', 'max:500'],
            'og_image_url' => ['nullable', 'string', 'max:500'],
            'is_indexed' => ['nullable', 'boolean'],
            'structured_data' => ['nullable', 'array'],
        ]);

        $seo = SeoMetadata::updateOrCreate(
            ['page_key' => $validated['page_key']],
            array_merge($validated, [
                'seoable_type' => WebsiteSetting::class,
                'seoable_id' => 0,
            ])
        );

        $this->auditLog->record('seo.updated', $seo);

        return response()->json(['data' => $seo]);
    }

    public function mediaLibrary(Request $request): JsonResponse
    {
        $media = PropertyMedia::query()
            ->with('mediable')
            ->when($request->filled('media_type') && $request->input('media_type') !== 'all', fn ($q) => $q->where('media_type', $request->input('media_type')))
            ->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%' . trim($request->input('q')) . '%'))
            ->latest()
            ->get();

        $models3d = ThreeDAsset::with('modelable')->latest()->get();

        return response()->json([
            'media' => $media,
            'models_3d' => $models3d,
        ]);
    }
}
