<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('media.upload') ?? false;
    }

    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'max:51200', // 50 MB max
                'mimes:jpg,jpeg,png,webp,avif,mp4,webm,pdf,glb,gltf',
            ],
            'mediable_type' => ['required', Rule::in(['property', 'project'])],
            'mediable_id' => ['required', 'integer', 'min:1'],
            'media_type' => ['required', Rule::in(['image', 'video', 'pdf_brochure', 'floor_plan', 'model_3d', 'panorama'])],
            'title' => ['nullable', 'string', 'max:160'],
            'is_primary' => ['nullable', 'boolean'],
        ];
    }
}
