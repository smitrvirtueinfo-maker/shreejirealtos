<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Property;
use App\Models\PropertyMedia;
use App\Models\ThreeDAsset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaStorageService
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function store(
        UploadedFile $file,
        string $mediableType,
        int $mediableId,
        string $mediaType,
        ?string $title = null,
        bool $isPrimary = false
    ): PropertyMedia|ThreeDAsset {
        $modelClass = $mediableType === 'project' ? Project::class : Property::class;
        $model = $modelClass::findOrFail($mediableId);

        $disk = config('filesystems.media_disk', env('MEDIA_DISK', 'public'));
        $folder = "shreeji/{$mediableType}s/{$mediableId}/{$mediaType}";
        $filename = Str::uuid()->toString() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs($folder, $filename, $disk);
        $url = Storage::disk($disk)->url($path);

        if ($mediaType === 'model_3d') {
            $asset = ThreeDAsset::create([
                'modelable_type' => $modelClass,
                'modelable_id' => $model->id,
                'title' => $title ?? $file->getClientOriginalName(),
                'format' => strtolower($file->getClientOriginalExtension()) === 'gltf' ? 'gltf' : 'glb',
                'disk' => $disk,
                'file_path' => $path,
                'file_url' => $url,
                'size_bytes' => $file->getSize(),
                'is_active' => true,
            ]);

            $this->auditLog->record('media.3d_uploaded', $asset, null, $asset->toArray());

            return $asset;
        }

        $media = PropertyMedia::create([
            'mediable_type' => $modelClass,
            'mediable_id' => $model->id,
            'media_type' => $mediaType,
            'disk' => $disk,
            'path' => $path,
            'url' => $url,
            'title' => $title ?? $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
            'size_bytes' => $file->getSize(),
            'is_primary' => $isPrimary,
        ]);

        if ($mediaType === 'image' && ($isPrimary || empty($model->hero_image_url))) {
            $model->update(['hero_image_url' => $url]);
        }

        $this->auditLog->record('media.uploaded', $media, null, $media->toArray());

        return $media;
    }
}
