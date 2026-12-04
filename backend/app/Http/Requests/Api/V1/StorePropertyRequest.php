<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('properties.manage') ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220', 'unique:properties,slug'],
            'purpose' => ['required', Rule::in(['sale', 'rent', 'commercial'])],
            'property_type_id' => ['required', 'integer', 'exists:property_types,id'],
            'location_id' => ['required', 'integer', 'exists:locations,id'],
            'builder_id' => ['nullable', 'integer', 'exists:builders,id'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'unit_id' => ['nullable', 'integer', 'exists:units,id'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'price_display' => ['nullable', 'string', 'max:120'],
            'currency' => ['nullable', 'string', 'size:3'],
            'bhk' => ['nullable', 'string', 'max:40'],
            'area_sqft' => ['required', 'numeric', 'min:50'],
            'carpet_area_sqft' => ['nullable', 'numeric', 'min:50'],
            'availability_status' => ['nullable', 'string', 'max:60'],
            'is_featured' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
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
