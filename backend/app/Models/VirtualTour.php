<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class VirtualTour extends Model
{
    protected $fillable = [
        'tourable_type',
        'tourable_id',
        'title',
        'provider',
        'tour_url',
        'thumbnail_url',
        'scenes',
        'hotspots',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'scenes' => 'array',
            'hotspots' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function tourable(): MorphTo
    {
        return $this->morphTo();
    }
}
