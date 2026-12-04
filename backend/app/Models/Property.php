<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'purpose',
        'property_type_id',
        'location_id',
        'builder_id',
        'project_id',
        'unit_id',
        'price',
        'max_price',
        'price_display',
        'currency',
        'bhk',
        'area_sqft',
        'max_area_sqft',
        'carpet_area_sqft',
        'availability_status',
        'is_featured',
        'is_published',
        'verification_status',
        'source_url',
        'extracted_at',
        'requires_verification_fields',
        'source_payload',
        'rera_number',
        'hero_image_url',
        'summary',
        'description',
        'specifications',
        'latitude',
        'longitude',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'max_price' => 'decimal:2',
            'area_sqft' => 'decimal:2',
            'max_area_sqft' => 'decimal:2',
            'carpet_area_sqft' => 'decimal:2',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
            'extracted_at' => 'datetime',
            'requires_verification_fields' => 'array',
            'source_payload' => 'array',
            'specifications' => 'array',
        ];
    }

    public function propertyType(): BelongsTo
    {
        return $this->belongsTo(PropertyType::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function builder(): BelongsTo
    {
        return $this->belongsTo(Builder::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function amenities(): BelongsToMany
    {
        return $this->belongsToMany(Amenity::class, 'property_amenity');
    }

    public function media(): MorphMany
    {
        return $this->morphMany(PropertyMedia::class, 'mediable')->orderBy('sort_order');
    }

    public function floorPlans(): MorphMany
    {
        return $this->morphMany(FloorPlan::class, 'plannable')->orderBy('sort_order');
    }

    public function threeDAssets(): MorphMany
    {
        return $this->morphMany(ThreeDAsset::class, 'modelable');
    }

    public function virtualTours(): MorphMany
    {
        return $this->morphMany(VirtualTour::class, 'tourable');
    }

    public function seoMetadata(): MorphOne
    {
        return $this->morphOne(SeoMetadata::class, 'seoable');
    }
}
