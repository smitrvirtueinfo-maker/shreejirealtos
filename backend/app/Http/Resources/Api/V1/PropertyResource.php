<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PropertyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'purpose' => $this->purpose,
            'category' => $this->propertyType?->name,
            'property_type_id' => $this->property_type_id,
            'locality' => $this->location?->name,
            'location_id' => $this->location_id,
            'builder_id' => $this->builder_id,
            'project_id' => $this->project_id,
            'city' => $this->location?->city ?? 'Ahmedabad',
            'price' => $this->price !== null ? (float) $this->price : null,
            'price_display' => $this->price_display ?? 'Price on Request',
            'currency' => $this->currency,
            'bhk' => $this->bhk ?? 'N/A',
            'area_sqft' => (float) $this->area_sqft,
            'carpet_area_sqft' => $this->carpet_area_sqft !== null ? (float) $this->carpet_area_sqft : null,
            'area_display' => number_format((float) $this->area_sqft) . ' sq.ft.',
            'availability' => $this->availability_status,
            'featured' => (bool) $this->is_featured,
            'published' => (bool) $this->is_published,
            'verification_status' => $this->verification_status ?? 'extracted',
            'source_url' => $this->source_url,
            'extracted_at' => $this->extracted_at?->toISOString(),
            'requires_verification_fields' => $this->requires_verification_fields ?? [],
            'source_payload' => $this->source_payload,
            'rera_number' => $this->rera_number,
            'hero_image' => $this->hero_image_url ?? '/images/hero-architecture.jpg',
            'gallery' => $this->whenLoaded('media', fn () => $this->media->where('media_type', 'image')->pluck('url')->values(), []),
            'media_items' => $this->whenLoaded('media', fn () => $this->media->map(fn ($m) => [
                'id' => $m->id,
                'url' => $m->url,
                'media_type' => $m->media_type,
                'is_primary' => (bool) $m->is_primary,
            ])->values(), []),
            'summary' => $this->summary,
            'description' => $this->description,
            'specifications' => $this->specifications ?? [],
            'amenities' => $this->whenLoaded('amenities', fn () => $this->amenities->pluck('name')->values(), []),
            'amenity_ids' => $this->whenLoaded('amenities', fn () => $this->amenities->pluck('id')->values(), []),
            'floor_plans' => $this->whenLoaded('floorPlans', fn () => $this->floorPlans->map(fn ($fp) => [
                'id' => $fp->id,
                'label' => $fp->label,
                'area_sqft' => (float) $fp->area_sqft,
                'configuration' => $fp->configuration,
                'image_url' => $fp->image_url,
                'pdf_url' => $fp->pdf_url,
                'notes' => $fp->notes,
            ])->values(), []),
            'builder' => $this->whenLoaded('builder', fn () => $this->builder ? [
                'id' => $this->builder->id,
                'name' => $this->builder->name,
                'rera_registration_no' => $this->builder->rera_registration_no,
                'is_verified' => (bool) $this->builder->is_verified,
            ] : null),
            'project' => $this->whenLoaded('project', fn () => $this->project ? [
                'id' => $this->project->id,
                'name' => $this->project->name,
                'slug' => $this->project->slug,
            ] : null),
            'three_d_assets' => $this->whenLoaded('threeDAssets', fn () => $this->threeDAssets, []),
            'virtual_tours' => $this->whenLoaded('virtualTours', fn () => $this->virtualTours, []),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
