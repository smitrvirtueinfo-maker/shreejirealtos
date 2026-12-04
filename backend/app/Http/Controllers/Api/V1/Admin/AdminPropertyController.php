<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PropertyResource;
use App\Models\Property;
use App\Models\PropertyMedia;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminPropertyController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Property::query()
            ->with(['propertyType', 'location', 'builder', 'project', 'amenities', 'media', 'seoMetadata'])
            ->when($request->filled('q'), function ($q) use ($request) {
                $term = trim($request->input('q'));
                $q->where('title', 'like', "%{$term}%")->orWhere('slug', 'like', "%{$term}%");
            })
            ->when($request->filled('purpose') && $request->input('purpose') !== 'all', fn ($q) => $q->where('purpose', $request->input('purpose')))
            ->when($request->filled('verification_status') && $request->input('verification_status') !== 'all', fn ($q) => $q->where('verification_status', $request->input('verification_status')))
            ->when($request->filled('published'), fn ($q) => $q->where('is_published', $request->boolean('published')))
            ->latest();

        return PropertyResource::collection($query->paginate((int) $request->input('per_page', 15)));
    }

    public function show(int $id): PropertyResource
    {
        $property = Property::with([
            'propertyType', 'location', 'builder', 'project', 'amenities', 'media', 'floorPlans', 'seoMetadata',
        ])->findOrFail($id);

        return new PropertyResource($property);
    }

    public function togglePublish(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $nextPublished = ! $property->is_published;
        $property->update([
            'is_published' => $nextPublished,
            'verification_status' => $nextPublished ? 'published' : 'verified',
        ]);
        $this->auditLog->record('property.publish_toggled', $property, null, ['is_published' => $property->is_published]);

        return response()->json([
            'is_published' => (bool) $property->is_published,
            'verification_status' => $property->verification_status,
        ]);
    }

    public function updateVerification(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $validated = $request->validate([
            'verification_status' => ['required', 'in:extracted,pending_verification,verified,published,archived'],
            'requires_verification_fields' => ['nullable', 'array'],
            'publish' => ['nullable', 'boolean'],
        ]);

        $publish = $validated['publish'] ?? ($validated['verification_status'] === 'published');
        $property->update([
            'verification_status' => $validated['verification_status'],
            'requires_verification_fields' => $validated['requires_verification_fields'] ?? ($validated['verification_status'] === 'verified' || $validated['verification_status'] === 'published' ? [] : $property->requires_verification_fields),
            'is_published' => (bool) $publish,
        ]);

        $this->auditLog->record('property.verification_updated', $property, null, $validated);

        return response()->json([
            'verification_status' => $property->verification_status,
            'is_published' => (bool) $property->is_published,
        ]);
    }

    public function toggleFeatured(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $property->update(['is_featured' => ! $property->is_featured]);
        $this->auditLog->record('property.featured_toggled', $property, null, ['is_featured' => $property->is_featured]);

        return response()->json(['is_featured' => (bool) $property->is_featured]);
    }

    public function updateMediaOrder(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $validated = $request->validate([
            'media_ids' => ['required', 'array'],
            'media_ids.*' => ['integer'],
        ]);

        foreach ($validated['media_ids'] as $index => $mediaId) {
            PropertyMedia::where('id', $mediaId)
                ->where('mediable_type', Property::class)
                ->where('mediable_id', $property->id)
                ->update(['sort_order' => $index + 1, 'is_primary' => $index === 0]);
        }

        return response()->json(['message' => 'Gallery order updated.']);
    }
}
