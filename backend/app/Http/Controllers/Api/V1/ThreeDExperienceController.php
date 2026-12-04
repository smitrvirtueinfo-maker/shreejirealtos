<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ThreeDAsset;
use App\Models\VirtualTour;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ThreeDExperienceController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    /**
     * Public 3D Experience payload for a project.
     * Exposes ONLY public architectural, unit availability, and pricing data — never private customer/sales records.
     */
    public function show(string $slug): JsonResponse
    {
        $project = Project::query()
            ->with([
                'location:id,name,city',
                'buildings' => fn ($q) => $q->select('id', 'project_id', 'name', 'code', 'total_floors', 'status'),
                'buildings.floors' => fn ($q) => $q->select('id', 'building_id', 'floor_number', 'label', 'total_area_sqft')->orderBy('floor_number'),
                'buildings.floors.units' => fn ($q) => $q->select(
                    'id',
                    'project_id',
                    'building_id',
                    'floor_id',
                    'unit_number',
                    'configuration',
                    'carpet_area_sqft',
                    'super_builtup_area_sqft',
                    'price',
                    'currency',
                    'facing',
                    'availability_status'
                ),
                'floorPlans',
                'media',
                'threeDAssets' => fn ($q) => $q->where('is_active', true),
                'virtualTours' => fn ($q) => $q->where('is_active', true),
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json([
            'data' => [
                'id' => $project->id,
                'slug' => $project->slug,
                'name' => $project->name,
                'project_type' => $project->project_type,
                'status' => $project->status,
                'locality' => $project->location?->name,
                'tagline' => $project->tagline,
                'hero_image' => $project->hero_image_url ?? '/images/hero-architecture.jpg',
                'gallery' => $project->media->pluck('url')->values(),
                'buildings' => $project->buildings,
                'floor_plans' => $project->floorPlans,
                'three_d_assets' => $project->threeDAssets,
                'virtual_tours' => $project->virtualTours,
            ],
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        return response()->json([
            'assets' => ThreeDAsset::with(['modelable', 'building:id,name,code'])->latest()->get(),
            'virtual_tours' => VirtualTour::with('tourable')->latest()->get(),
        ]);
    }

    public function adminUpdateAsset(Request $request, int $id): JsonResponse
    {
        $asset = ThreeDAsset::findOrFail($id);
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:160'],
            'building_id' => ['nullable', 'integer', 'exists:buildings,id'],
            'hotspots' => ['nullable', 'array'],
            'is_active' => ['sometimes', 'boolean'],
            'is_demo_model' => ['sometimes', 'boolean'],
        ]);

        $asset->update($validated);
        $this->auditLog->record('3d_asset.updated', $asset);

        return response()->json(['data' => $asset->fresh(['modelable', 'building:id,name,code'])]);
    }

    public function adminStoreTour(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'title' => ['required', 'string', 'max:160'],
            'provider' => ['nullable', 'string', 'max:60'],
            'tour_url' => ['required', 'string', 'max:600'],
            'thumbnail_url' => ['nullable', 'string', 'max:500'],
            'scenes' => ['nullable', 'array'],
            'hotspots' => ['nullable', 'array'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $tour = VirtualTour::create([
            'tourable_type' => Project::class,
            'tourable_id' => $validated['project_id'],
            'title' => $validated['title'],
            'provider' => $validated['provider'] ?? 'panorama',
            'tour_url' => $validated['tour_url'],
            'thumbnail_url' => $validated['thumbnail_url'] ?? '/images/residential-sanctuary.jpg',
            'scenes' => $validated['scenes'] ?? [],
            'hotspots' => $validated['hotspots'] ?? [],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $this->auditLog->record('virtual_tour.created', $tour);

        return response()->json(['data' => $tour], 201);
    }

    public function adminDeleteTour(int $id): JsonResponse
    {
        VirtualTour::findOrFail($id)->delete();
        return response()->json(['message' => 'Virtual tour removed.']);
    }
}
