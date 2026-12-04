<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Builder extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'rera_registration_no',
        'website',
        'email',
        'phone',
        'logo_url',
        'established_year',
        'description',
        'is_verified',
        'is_published',
        'verification_status',
        'source_url',
        'extracted_at',
        'source_payload',
    ];

    protected function casts(): array
    {
        return [
            'is_verified' => 'boolean',
            'is_published' => 'boolean',
            'extracted_at' => 'datetime',
            'source_payload' => 'array',
        ];
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }

    public function properties(): HasMany
    {
        return $this->hasMany(Property::class);
    }
}
