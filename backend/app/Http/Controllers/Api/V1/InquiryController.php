<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreInquiryRequest;
use App\Models\Inquiry;
use App\Models\LeadActivity;
use App\Services\AuditLogService;
use App\Services\InquiryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use OpenApi\Attributes as OA;

class InquiryController extends Controller
{
    public function __construct(
        private readonly InquiryService $inquiryService,
        private readonly AuditLogService $auditLog
    ) {}

    #[OA\Post(
        path: '/inquiries',
        summary: 'Submit a property, project, or general advisory inquiry',
        tags: ['Inquiries'],
        responses: [
            new OA\Response(response: 201, description: 'Inquiry created'),
            new OA\Response(response: 422, description: 'Validation or duplicate submission error'),
        ]
    )]
    public function store(StoreInquiryRequest $request): JsonResponse
    {
        $inquiry = $this->inquiryService->create(
            $request->validated(),
            $request->user('sanctum'),
            $request->ip()
        );

        return response()->json([
            'success' => true,
            'reference_id' => $inquiry->reference_code,
            'message' => "Thank you, {$inquiry->name}. Your inquiry ({$inquiry->reference_code}) has been received by Shreeji Realtors.",
            'data' => $inquiry,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Inquiry::class);

        $inquiries = Inquiry::query()
            ->with(['property:id,title,slug', 'project:id,name,slug', 'assignedExecutive:id,name,email', 'activities'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->latest()
            ->paginate((int) $request->input('per_page', 20));

        return response()->json($inquiries);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $inquiry = Inquiry::findOrFail($id);
        $this->authorize('update', $inquiry);

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(['new', 'contacted', 'qualified', 'closed', 'spam'])],
            'assigned_executive_id' => ['nullable', 'integer', 'exists:users,id'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $old = $inquiry->toArray();
        $inquiry->update(array_intersect_key($validated, array_flip(['status', 'assigned_executive_id'])));

        if (! empty($validated['note']) || isset($validated['status']) || isset($validated['assigned_executive_id'])) {
            LeadActivity::create([
                'inquiry_id' => $inquiry->id,
                'actor_id' => $request->user()->id,
                'activity_type' => 'updated',
                'description' => $validated['note'] ?? 'Inquiry status/assignment updated.',
                'metadata' => array_intersect_key($validated, array_flip(['status', 'assigned_executive_id'])),
            ]);
        }

        $this->auditLog->record('inquiry.updated', $inquiry, $old, $inquiry->fresh()->toArray());

        return response()->json(['data' => $inquiry->fresh(['activities', 'assignedExecutive'])]);
    }
}
