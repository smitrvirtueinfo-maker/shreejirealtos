<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'type' => $this->project_type,
            'status' => $this->status,
            'locality' => $this->location?->name,
            'rera_number' => $this->rera_number,
            'configurations' => $this->configurations,
            'min_price' => $this->min_price !== null ? (float) $this->min_price : null,
            'max_price' => $this->max_price !== null ? (float) $this->max_price : null,
            'currency' => $this->currency,
            'min_area_sqft' => $this->min_area_sqft !== null ? (float) $this->min_area_sqft : null,
            'max_area_sqft' => $this->max_area_sqft !== null ? (float) $this->max_area_sqft : null,
            'area_range' => ($this->min_area_sqft && $this->max_area_sqft)
                ? number_format((float) $this->min_area_sqft) . ' – ' . number_format((float) $this->max_area_sqft) . ' sq.ft.'
                : null,
            'tagline' => $this->tagline,
            'description' => $this->description,
            'hero_image' => $this->hero_image_url ?? '/images/hero-architecture.jpg',
            'amenities' => $this->amenities_summary ?? [],
            'featured' => (bool) $this->is_featured,
            'has_3d_experience' => (bool) $this->has_3d_experience,
            'possession_date' => $this->possession_date?->toDateString(),
            'builder' => $this->whenLoaded('builder', fn () => [
                'id' => $this->builder->id,
                'name' => $this->builder->name,
                'rera_registration_no' => $this->builder->rera_registration_no,
                'description' => $this->builder->description,
                'is_verified' => (bool) $this->builder->is_verified,
            ]),
            'buildings' => $this->whenLoaded('buildings', fn () => $this->buildings->map(fn ($b) => [
                'id' => $b->id,
                'name' => $b->name,
                'code' => $b->code,
                'total_floors' => $b->total_floors,
                'status' => $b->status,
                'floors' => $b->relationLoaded('floors') ? $b->floors->map(fn ($f) => [
                    'id' => $f->id,
                    'floor_number' => $f->floor_number,
                    'label' => $f->label,
                    'units' => $f->relationLoaded('units') ? $f->units : [],
                ]) : [],
            ])),
            'floor_plans' => $this->whenLoaded('floorPlans', fn () => $this->floorPlans, []),
            'gallery' => $this->whenLoaded('media', fn () => $this->media->pluck('url')->values(), []),
            'three_d_assets' => $this->whenLoaded('threeDAssets', fn () => $this->threeDAssets, []),
        ];
    }
}
