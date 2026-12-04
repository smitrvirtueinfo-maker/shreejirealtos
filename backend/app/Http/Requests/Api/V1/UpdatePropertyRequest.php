<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('properties.manage') ?? false;
    }

    public function rules(): array
    {
        $id = $this->route('id');

        return [
            'title' => ['sometimes', 'string', 'max:200'],
            'slug' => ['sometimes', 'string', 'max:220', Rule::unique('properties', 'slug')->ignore($id)],
            'purpose' => ['sometimes', Rule::in(['sale', 'rent', 'commercial'])],
            'property_type_id' => ['sometimes', 'integer', 'exists:property_types,id'],
            'location_id' => ['sometimes', 'integer', 'exists:locations,id'],
            'builder_id' => ['nullable', 'integer', 'exists:builders,id'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'price_display' => ['nullable', 'string', 'max:120'],
            'bhk' => ['nullable', 'string', 'max:40'],
            'area_sqft' => ['sometimes', 'numeric', 'min:50'],
            'carpet_area_sqft' => ['nullable', 'numeric', 'min:50'],
            'availability_status' => ['sometimes', 'string', 'max:60'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_published' => ['sometimes', 'boolean'],
            'rera_number' => ['nullable', 'string', 'max:120'],
            'hero_image_url' => ['nullable', 'string', 'max:500'],
            'summary' => ['nullable', 'string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'specifications' => ['nullable', 'array'],
            'amenity_ids' => ['nullable', 'array'],
            'amenity_ids.*' => ['integer', 'exists:amenities,id'],
        ];
    }
}
