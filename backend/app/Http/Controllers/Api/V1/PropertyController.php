<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePropertyRequest;
use App\Http\Requests\Api\V1\UpdatePropertyRequest;
use App\Http\Resources\Api\V1\PropertyResource;
use App\Models\Property;
use App\Services\PropertyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use OpenApi\Attributes as OA;

class PropertyController extends Controller
{
    public function __construct(private readonly PropertyService $propertyService) {}

    #[OA\Get(
        path: '/properties',
        summary: 'List published properties with filtering, sorting, and pagination',
        tags: ['Properties'],
        parameters: [
            new OA\Parameter(name: 'purpose', in: 'query', schema: new OA\Schema(type: 'string', enum: ['sale', 'rent', 'commercial'])),
            new OA\Parameter(name: 'locality', in: 'query', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'type', in: 'query', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'bhk', in: 'query', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'min_price', in: 'query', schema: new OA\Schema(type: 'number')),
            new OA\Parameter(name: 'max_price', in: 'query', schema: new OA\Schema(type: 'number')),
            new OA\Parameter(name: 'min_area', in: 'query', schema: new OA\Schema(type: 'number')),
            new OA\Parameter(name: 'sort', in: 'query', schema: new OA\Schema(type: 'string', enum: ['latest', 'price_asc', 'price_desc', 'area_desc', 'featured'])),
            new OA\Parameter(name: 'per_page', in: 'query', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Paginated property list'),
        ]
    )]
    public function index(Request $request): AnonymousResourceCollection
    {
        $properties = $this->propertyService->list(
            $request->only(['purpose', 'locality', 'type', 'bhk', 'availability', 'min_price', 'max_price', 'min_area', 'q', 'sort']),
            (int) $request->input('per_page', 12)
        );

        return PropertyResource::collection($properties);
    }

    #[OA\Get(
        path: '/properties/featured',
        summary: 'Get featured properties',
        tags: ['Properties'],
        responses: [new OA\Response(response: 200, description: 'Featured properties')]
    )]
    public function featured(Request $request): AnonymousResourceCollection
    {
        $limit = min(max((int) $request->input('limit', 6), 1), 20);

        return PropertyResource::collection($this->propertyService->featured($limit));
    }

    #[OA\Get(
        path: '/properties/search',
        summary: 'Search properties by keyword and filters',
        tags: ['Properties'],
        responses: [new OA\Response(response: 200, description: 'Search results')]
    )]
    public function search(Request $request): AnonymousResourceCollection
    {
        return $this->index($request);
    }

    #[OA\Get(
        path: '/properties/{slug}',
        summary: 'Get single property details by slug',
        tags: ['Properties'],
        parameters: [new OA\Parameter(name: 'slug', in: 'path', required: true, schema: new OA\Schema(type: 'string'))],
        responses: [
            new OA\Response(response: 200, description: 'Property details'),
            new OA\Response(response: 404, description: 'Property not found'),
        ]
    )]
    public function show(string $slug): PropertyResource
    {
        return new PropertyResource($this->propertyService->findBySlug($slug));
    }

    #[OA\Post(
        path: '/admin/properties',
        summary: 'Create a new property (Admin)',
        security: [['sanctum' => []]],
        tags: ['Admin Properties'],
        responses: [
            new OA\Response(response: 201, description: 'Property created'),
            new OA\Response(response: 403, description: 'Forbidden'),
        ]
    )]
    public function store(StorePropertyRequest $request): JsonResponse
    {
        $property = $this->propertyService->create($request->validated());

        return (new PropertyResource($property))->response()->setStatusCode(201);
    }

    #[OA\Put(
        path: '/admin/properties/{id}',
        summary: 'Update an existing property (Admin)',
        security: [['sanctum' => []]],
        tags: ['Admin Properties'],
        responses: [new OA\Response(response: 200, description: 'Property updated')]
    )]
    public function update(UpdatePropertyRequest $request, int $id): PropertyResource
    {
        $property = Property::findOrFail($id);
        $this->authorize('update', $property);

        return new PropertyResource($this->propertyService->update($property, $request->validated()));
    }

    #[OA\Delete(
        path: '/admin/properties/{id}',
        summary: 'Soft-delete a property (Admin)',
        security: [['sanctum' => []]],
        tags: ['Admin Properties'],
        responses: [new OA\Response(response: 200, description: 'Property deleted')]
    )]
    public function destroy(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $this->authorize('delete', $property);
        $this->propertyService->delete($property);

        return response()->json(['message' => 'Property deleted successfully.']);
    }
}
