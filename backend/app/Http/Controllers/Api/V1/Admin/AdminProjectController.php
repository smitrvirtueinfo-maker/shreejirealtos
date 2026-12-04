<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ProjectResource;
use App\Models\Building;
use App\Models\Floor;
use App\Models\Project;
use App\Models\Unit;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class AdminProjectController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $projects = Project::query()
            ->with(['builder', 'location', 'buildings.floors.units', 'media', 'floorPlans'])
            ->when($request->filled('q'), fn ($q) => $q->where('name', 'like', '%' . trim($request->input('q')) . '%'))
            ->latest()
            ->paginate((int) $request->input('per_page', 15));

        return ProjectResource::collection($projects);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'builder_id' => ['required', 'integer', 'exists:builders,id'],
            'location_id' => ['required', 'integer', 'exists:locations,id'],
            'project_type' => ['required', 'string', 'max:40'],
            'status' => ['required', 'string', 'max:60'],
            'rera_number' => ['nullable', 'string', 'max:120'],
            'configurations' => ['nullable', 'string', 'max:160'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'min_area_sqft' => ['nullable', 'numeric', 'min:0'],
            'max_area_sqft' => ['nullable', 'numeric', 'min:0'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'hero_image_url' => ['nullable', 'string', 'max:500'],
            'amenities_summary' => ['nullable', 'array'],
            'is_featured' => ['nullable', 'boolean'],
            'has_3d_experience' => ['nullable', 'boolean'],
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . Str::lower(Str::random(4));
        $validated['currency'] = 'INR';

        $project = Project::create($validated);
        $this->auditLog->record('project.created', $project, null, $project->toArray());

        return (new ProjectResource($project->load(['builder', 'location'])))->response()->setStatusCode(201);
    }

    public function update(Request $request, int $id): ProjectResource
    {
        $project = Project::findOrFail($id);
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'status' => ['sometimes', 'string', 'max:60'],
            'rera_number' => ['nullable', 'string', 'max:120'],
            'configurations' => ['nullable', 'string', 'max:160'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'is_featured' => ['sometimes', 'boolean'],
            'has_3d_experience' => ['sometimes', 'boolean'],
        ]);

        $project->update($validated);
        $this->auditLog->record('project.updated', $project);

        return new ProjectResource($project->fresh(['builder', 'location', 'buildings.floors.units']));
    }

    public function destroy(int $id): JsonResponse
    {
        $project = Project::findOrFail($id);
        $project->delete();
        $this->auditLog->record('project.deleted', $project);

        return response()->json(['message' => 'Project deleted.']);
    }

    public function createBuilding(Request $request, int $projectId): JsonResponse
    {
        $project = Project::findOrFail($projectId);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40'],
            'total_floors' => ['required', 'integer', 'min:1', 'max:120'],
        ]);

        $building = Building::create([
            'project_id' => $project->id,
            'name' => $validated['name'],
            'code' => strtoupper($validated['code']),
            'total_floors' => $validated['total_floors'],
            'status' => 'Active',
        ]);

        return response()->json(['data' => $building], 201);
    }

    public function createFloor(Request $request, int $buildingId): JsonResponse
    {
        $building = Building::findOrFail($buildingId);
        $validated = $request->validate([
            'floor_number' => ['required', 'integer', 'min:-5', 'max:150'],
            'label' => ['required', 'string', 'max:80'],
            'total_area_sqft' => ['nullable', 'numeric', 'min:100'],
        ]);

        $floor = Floor::create([
            'building_id' => $building->id,
            'floor_number' => $validated['floor_number'],
            'label' => $validated['label'],
            'total_area_sqft' => $validated['total_area_sqft'] ?? null,
        ]);

        return response()->json(['data' => $floor], 201);
    }

    public function bulkCreateUnits(Request $request, int $floorId): JsonResponse
    {
        $floor = Floor::with('building')->findOrFail($floorId);
        $validated = $request->validate([
            'units' => ['required', 'array', 'min:1', 'max:50'],
            'units.*.unit_number' => ['required', 'string', 'max:50'],
            'units.*.configuration' => ['required', 'string', 'max:80'],
            'units.*.super_builtup_area_sqft' => ['required', 'numeric', 'min:100'],
            'units.*.carpet_area_sqft' => ['nullable', 'numeric', 'min:100'],
            'units.*.price' => ['required', 'numeric', 'min:0'],
            'units.*.facing' => ['nullable', 'string', 'max:40'],
            'units.*.availability_status' => ['nullable', 'string', 'max:40'],
        ]);

        $created = [];
        foreach ($validated['units'] as $u) {
            $created[] = Unit::create([
                'project_id' => $floor->building->project_id,
                'building_id' => $floor->building_id,
                'floor_id' => $floor->id,
                'unit_number' => $u['unit_number'],
                'configuration' => $u['configuration'],
                'super_builtup_area_sqft' => $u['super_builtup_area_sqft'],
                'carpet_area_sqft' => $u['carpet_area_sqft'] ?? null,
                'price' => $u['price'],
                'currency' => 'INR',
                'facing' => $u['facing'] ?? null,
                'availability_status' => $u['availability_status'] ?? 'available',
            ]);
        }

        $this->auditLog->record('units.bulk_created', $floor, null, ['count' => count($created)]);

        return response()->json(['data' => $created, 'count' => count($created)], 201);
    }

    public function updateUnit(Request $request, int $id): JsonResponse
    {
        $unit = Unit::findOrFail($id);
        $validated = $request->validate([
            'availability_status' => ['sometimes', 'string', 'max:40'],
            'price' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $unit->update($validated);
        return response()->json(['data' => $unit->fresh()]);
    }
}
