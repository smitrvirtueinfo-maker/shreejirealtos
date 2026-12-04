<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UploadMediaRequest;
use App\Models\PropertyMedia;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use OpenApi\Attributes as OA;

class MediaController extends Controller
{
    public function __construct(private readonly MediaStorageService $mediaService) {}

    #[OA\Post(
        path: '/admin/media/upload',
        summary: 'Upload property/project media (images, videos, PDFs, floor plans, GLB/GLTF, panoramas) to S3-compatible or local storage',
        security: [['sanctum' => []]],
        tags: ['Media'],
        responses: [
            new OA\Response(response: 201, description: 'Media uploaded'),
            new OA\Response(response: 422, description: 'Invalid file type or size'),
        ]
    )]
    public function upload(UploadMediaRequest $request): JsonResponse
    {
        $data = $request->validated();
        $record = $this->mediaService->store(
            $request->file('file'),
            $data['mediable_type'],
            (int) $data['mediable_id'],
            $data['media_type'],
            $data['title'] ?? null,
            (bool) ($data['is_primary'] ?? false)
        );

        return response()->json(['data' => $record], 201);
    }

    public function destroy(int $id): JsonResponse
    {
        $media = PropertyMedia::findOrFail($id);
        Storage::disk($media->disk)->delete($media->path);
        $media->delete();

        return response()->json(['message' => 'Media removed.']);
    }
}
