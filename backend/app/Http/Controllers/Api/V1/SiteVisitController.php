<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreSiteVisitRequest;
use App\Models\SiteVisit;
use App\Services\AuditLogService;
use App\Services\SiteVisitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class SiteVisitController extends Controller
{
    public function __construct(
        private readonly SiteVisitService $siteVisitService,
        private readonly AuditLogService $auditLog
    ) {}

    #[OA\Post(
        path: '/site-visits',
        summary: 'Book a property or project site visit with conflict detection',
        tags: ['Site Visits'],
        responses: [
            new OA\Response(response: 201, description: 'Site visit booked'),
            new OA\Response(response: 422, description: 'Scheduling conflict or validation error'),
        ]
    )]
    public function store(StoreSiteVisitRequest $request): JsonResponse
    {
        $visit = $this->siteVisitService->book(
            $request->validated(),
            $request->user('sanctum')
        );

        return response()->json([
            'success' => true,
            'reference_code' => $visit->reference_code,
            'data' => $visit,
        ], 201);
    }

    public function reschedule(Request $request, int $id): JsonResponse
    {
        $visit = SiteVisit::findOrFail($id);
        $this->authorize('update', $visit);

        $validated = $request->validate([
            'scheduled_at' => ['required', 'date', 'after:now'],
        ]);

        $updated = $this->siteVisitService->reschedule($visit, $validated['scheduled_at']);

        return response()->json(['data' => $updated]);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $visit = SiteVisit::findOrFail($id);
        $this->authorize('update', $visit);

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $old = $visit->toArray();
        $visit->update([
            'status' => 'cancelled',
            'cancellation_reason' => $validated['reason'] ?? null,
        ]);

        $this->auditLog->record('site_visit.cancelled', $visit, $old, $visit->fresh()->toArray());

        return response()->json(['data' => $visit->fresh()]);
    }

    public function confirm(Request $request, int $id): JsonResponse
    {
        $visit = SiteVisit::findOrFail($id);
        $this->authorize('update', $visit);

        $visit->update([
            'status' => 'confirmed',
            'confirmed_at' => now(),
            'assigned_executive_id' => $request->input('assigned_executive_id', $visit->assigned_executive_id ?? $request->user()->id),
        ]);

        $this->auditLog->record('site_visit.confirmed', $visit);

        return response()->json(['data' => $visit->fresh(['assignedExecutive'])]);
    }
}
