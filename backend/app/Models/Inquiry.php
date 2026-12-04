<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Inquiry extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'reference_code',
        'customer_id',
        'property_id',
        'project_id',
        'assigned_executive_id',
        'name',
        'email',
        'phone',
        'interest',
        'message',
        'source',
        'status',
        'preferred_visit_date',
        'follow_up_at',
        'internal_notes',
        'fingerprint_hash',
        'ip_address',
    ];

    protected function casts(): array
    {
        return [
            'preferred_visit_date' => 'date',
            'follow_up_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function assignedExecutive(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_executive_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LeadActivity::class)->latest();
    }
}
