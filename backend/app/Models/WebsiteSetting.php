<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'group',
        'verification_status',
        'source_url',
        'extracted_at',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'array',
            'extracted_at' => 'datetime',
        ];
    }
}
