<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'builder_id',
        'location_id',
        'project_type',
        'status',
        'rera_number',
        'configurations',
        'min_price',
        'max_price',
        'currency',
        'min_area_sqft',
        'max_area_sqft',
        'tagline',
        'description',
        'hero_image_url',
        'amenities_summary',
        'is_featured',
        'has_3d_experience',
        'possession_date',
    ];

    protected function casts(): array
    {
        return [
            'min_price' => 'decimal:2',
            'max_price' => 'decimal:2',
            'min_area_sqft' => 'decimal:2',
            'max_area_sqft' => 'decimal:2',
            'amenities_summary' => 'array',
            'is_featured' => 'boolean',
            'has_3d_experience' => 'boolean',
            'possession_date' => 'date',
        ];
    }

    public function builder(): BelongsTo
    {
        return $this->belongsTo(Builder::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function buildings(): HasMany
    {
        return $this->hasMany(Building::class);
    }

    public function units(): HasMany
    {
        return $this->hasMany(Unit::class);
    }

    public function properties(): HasMany
    {
        return $this->hasMany(Property::class);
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
}
