<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ThreeDAsset extends Model
{
    protected $fillable = [
        'modelable_type',
        'modelable_id',
        'building_id',
        'title',
        'format',
        'disk',
        'file_path',
        'file_url',
        'poster_url',
        'hotspots',
        'size_bytes',
        'is_active',
        'is_demo_model',
    ];

    protected function casts(): array
    {
        return [
            'hotspots' => 'array',
            'is_active' => 'boolean',
            'is_demo_model' => 'boolean',
        ];
    }

    public function modelable(): MorphTo
    {
        return $this->morphTo();
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }
}
