<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use OpenApi\Attributes as OA;

class ProjectController extends Controller
{
    #[OA\Get(
        path: '/projects',
        summary: 'List all projects with builder and location info',
        tags: ['Projects'],
        responses: [new OA\Response(response: 200, description: 'Paginated project list')]
    )]
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Project::query()
            ->with(['builder', 'location', 'media'])
            ->when($request->filled('type'), fn ($q) => $q->where('project_type', $request->input('type')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->latest();

        return ProjectResource::collection($query->paginate((int) $request->input('per_page', 12)));
    }

    #[OA\Get(
        path: '/projects/{slug}',
        summary: 'Get full project details including buildings, floors, units, floor plans, and 3D assets',
        tags: ['Projects'],
        responses: [new OA\Response(response: 200, description: 'Project details')]
    )]
    public function show(string $slug): ProjectResource
    {
        $project = Project::query()
            ->with([
                'builder',
                'location',
                'buildings.floors.units',
                'floorPlans',
                'media',
                'threeDAssets',
                'virtualTours',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        return new ProjectResource($project);
    }

    public function units(string $slug, Request $request)
    {
        $project = Project::where('slug', $slug)->firstOrFail();

        $units = $project->units()
            ->with(['building', 'floor'])
            ->when($request->filled('status'), fn ($q) => $q->where('availability_status', $request->input('status')))
            ->when($request->filled('building_id'), fn ($q) => $q->where('building_id', $request->integer('building_id')))
            ->orderBy('building_id')
            ->orderBy('floor_id')
            ->get();

        return response()->json([
            'project_id' => $project->id,
            'project_name' => $project->name,
            'currency' => $project->currency,
            'units' => $units,
        ]);
    }
}
