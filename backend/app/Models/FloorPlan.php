<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class FloorPlan extends Model
{
    protected $fillable = [
        'plannable_type',
        'plannable_id',
        'label',
        'area_sqft',
        'configuration',
        'image_url',
        'pdf_url',
        'notes',
        'sort_order',
    ];

    protected function casts(): array
    {
        return ['area_sqft' => 'decimal:2'];
    }

    public function plannable(): MorphTo
    {
        return $this->morphTo();
    }
}
