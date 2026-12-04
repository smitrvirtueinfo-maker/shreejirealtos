<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class PropertyMedia extends Model
{
    protected $table = 'property_media';

    protected $fillable = [
        'mediable_type',
        'mediable_id',
        'media_type',
        'disk',
        'path',
        'url',
        'title',
        'mime_type',
        'size_bytes',
        'sort_order',
        'is_primary',
    ];

    protected function casts(): array
    {
        return ['is_primary' => 'boolean'];
    }

    public function mediable(): MorphTo
    {
        return $this->morphTo();
    }
}
