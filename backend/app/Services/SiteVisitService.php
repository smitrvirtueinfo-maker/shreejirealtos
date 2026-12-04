<?php

namespace App\Services;

use App\Models\SiteVisit;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SiteVisitService
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function book(array $data, ?User $user = null): SiteVisit
    {
        $scheduledAt = Carbon::parse($data['scheduled_at']);
        $duration = (int) ($data['duration_minutes'] ?? 60);

        $this->assertNoConflict(
            $scheduledAt,
            $duration,
            $data['assigned_executive_id'] ?? null,
            $data['property_id'] ?? null
        );

        $visit = SiteVisit::create([
            'reference_code' => 'SV-' . strtoupper(Str::random(7)),
            'customer_id' => $user?->customer?->id,
            'property_id' => $data['property_id'] ?? null,
            'project_id' => $data['project_id'] ?? null,
            'assigned_executive_id' => $data['assigned_executive_id'] ?? null,
            'visitor_name' => $data['visitor_name'],
            'visitor_email' => $data['visitor_email'],
            'visitor_phone' => $data['visitor_phone'],
            'scheduled_at' => $scheduledAt,
            'duration_minutes' => $duration,
            'status' => 'pending',
            'notes' => $data['notes'] ?? null,
        ]);

        $this->auditLog->record('site_visit.booked', $visit, null, $visit->toArray());

        return $visit->load(['property', 'project', 'assignedExecutive']);
    }

    public function reschedule(SiteVisit $visit, string $newDateTime): SiteVisit
    {
        $scheduledAt = Carbon::parse($newDateTime);

        $this->assertNoConflict(
            $scheduledAt,
            $visit->duration_minutes,
            $visit->assigned_executive_id,
            $visit->property_id,
            $visit->id
        );

        $old = $visit->toArray();
        $visit->update([
            'scheduled_at' => $scheduledAt,
            'status' => 'rescheduled',
        ]);

        $this->auditLog->record('site_visit.rescheduled', $visit, $old, $visit->fresh()->toArray());

        return $visit->fresh(['property', 'project', 'assignedExecutive']);
    }

    public function assertNoConflict(
        Carbon $scheduledAt,
        int $durationMinutes,
        ?int $executiveId = null,
        ?int $propertyId = null,
        ?int $ignoreVisitId = null
    ): void {
        $windowStart = $scheduledAt->copy()->subMinutes($durationMinutes - 1);
        $windowEnd = $scheduledAt->copy()->addMinutes($durationMinutes - 1);

        $query = SiteVisit::query()
            ->whereNotIn('status', ['cancelled', 'completed'])
            ->whereBetween('scheduled_at', [$windowStart, $windowEnd]);

        if ($ignoreVisitId) {
            $query->where('id', '!=', $ignoreVisitId);
        }

        if ($executiveId) {
            $execConflict = (clone $query)->where('assigned_executive_id', $executiveId)->exists();
            if ($execConflict) {
                throw ValidationException::withMessages([
                    'scheduled_at' => ['The assigned advisor already has a scheduled site visit during this time slot.'],
                ]);
            }
        }

        if ($propertyId) {
            $propConflict = (clone $query)->where('property_id', $propertyId)->exists();
            if ($propConflict) {
                throw ValidationException::withMessages([
                    'scheduled_at' => ['This property already has an overlapping site visit reservation. Please select another slot.'],
                ]);
            }
        }
    }
}
