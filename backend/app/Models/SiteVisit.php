<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SiteVisit extends Model
{
    protected $fillable = [
        'reference_code',
        'customer_id',
        'inquiry_id',
        'property_id',
        'project_id',
        'assigned_executive_id',
        'visitor_name',
        'visitor_email',
        'visitor_phone',
        'scheduled_at',
        'duration_minutes',
        'status',
        'reminder_sent',
        'notes',
        'cancellation_reason',
        'confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'reminder_sent' => 'boolean',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function inquiry(): BelongsTo
    {
        return $this->belongsTo(Inquiry::class);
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
}
