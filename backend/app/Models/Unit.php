<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Unit extends Model
{
    protected $fillable = [
        'project_id',
        'building_id',
        'floor_id',
        'unit_number',
        'configuration',
        'carpet_area_sqft',
        'super_builtup_area_sqft',
        'price',
        'currency',
        'facing',
        'availability_status',
    ];

    protected function casts(): array
    {
        return [
            'carpet_area_sqft' => 'decimal:2',
            'super_builtup_area_sqft' => 'decimal:2',
            'price' => 'decimal:2',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function floor(): BelongsTo
    {
        return $this->belongsTo(Floor::class);
    }
}
