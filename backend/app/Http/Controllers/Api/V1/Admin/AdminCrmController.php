<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Inquiry;
use App\Models\LeadActivity;
use App\Models\SiteVisit;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminCrmController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public const LEAD_STATUSES = [
        'new',
        'contacted',
        'interested',
        'site_visit_scheduled',
        'negotiation',
        'converted',
        'closed_lost',
    ];

    public function leads(Request $request): JsonResponse
    {
        $query = Inquiry::query()
            ->with(['property:id,title,slug', 'project:id,name,slug', 'assignedExecutive:id,name,email', 'activities.actor:id,name'])
            ->when($request->filled('status') && $request->input('status') !== 'all', fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('source') && $request->input('source') !== 'all', fn ($q) => $q->where('source', $request->input('source')))
            ->when($request->filled('executive_id'), fn ($q) => $q->where('assigned_executive_id', $request->integer('executive_id')))
            ->when($request->filled('q'), function ($q) use ($request) {
                $term = trim($request->input('q'));
                $q->where(function ($sub) use ($term) {
                    $sub->where('name', 'like', "%{$term}%")
                        ->orWhere('email', 'like', "%{$term}%")
                        ->orWhere('phone', 'like', "%{$term}%")
                        ->orWhere('reference_code', 'like', "%{$term}%");
                });
            })
            ->latest();

        return response()->json($query->paginate((int) $request->input('per_page', 20)));
    }

    public function showLead(int $id): JsonResponse
    {
        $lead = Inquiry::with([
            'property:id,title,slug',
            'project:id,name,slug',
            'assignedExecutive:id,name,email',
            'activities.actor:id,name',
        ])->findOrFail($id);

        return response()->json(['data' => $lead]);
    }

    public function updateLead(Request $request, int $id): JsonResponse
    {
        $lead = Inquiry::findOrFail($id);
        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(self::LEAD_STATUSES)],
            'assigned_executive_id' => ['nullable', 'integer', 'exists:users,id'],
            'follow_up_at' => ['nullable', 'date'],
            'internal_notes' => ['nullable', 'string', 'max:3000'],
            'activity_type' => ['nullable', 'string', 'max:60'],
            'activity_description' => ['nullable', 'string', 'max:1000'],
        ]);

        $old = $lead->toArray();
        $lead->update(array_intersect_key($validated, array_flip([
            'status', 'assigned_executive_id', 'follow_up_at', 'internal_notes',
        ])));

        $desc = $validated['activity_description']
            ?? (isset($validated['status']) ? "Pipeline moved to {$validated['status']}" : 'Lead record updated');

        LeadActivity::create([
            'inquiry_id' => $lead->id,
            'actor_id' => $request->user()->id,
            'activity_type' => $validated['activity_type'] ?? 'updated',
            'description' => $desc,
            'metadata' => array_intersect_key($validated, array_flip(['status', 'assigned_executive_id', 'follow_up_at'])),
        ]);

        $this->auditLog->record('lead.updated', $lead, $old, $lead->fresh()->toArray());

        return response()->json([
            'data' => $lead->fresh(['property:id,title,slug', 'project:id,name,slug', 'assignedExecutive:id,name,email', 'activities.actor:id,name']),
        ]);
    }

    public function exportLeads(Request $request): StreamedResponse
    {
        $leads = Inquiry::query()
            ->with(['property:id,title', 'assignedExecutive:id,name'])
            ->when($request->filled('status') && $request->input('status') !== 'all', fn ($q) => $q->where('status', $request->input('status')))
            ->latest()
            ->get();

        return response()->streamDownload(function () use ($leads) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Reference', 'Name', 'Email', 'Phone', 'Status', 'Source', 'Property', 'Executive', 'Created At']);
            foreach ($leads as $lead) {
                fputcsv($out, [
                    $lead->reference_code,
                    $lead->name,
                    $lead->email,
                    $lead->phone,
                    $lead->status,
                    $lead->source,
                    $lead->property?->title ?? '-',
                    $lead->assignedExecutive?->name ?? 'Unassigned',
                    $lead->created_at?->toDateTimeString(),
                ]);
            }
            fclose($out);
        }, 'shreeji-leads-export.csv', ['Content-Type' => 'text/csv']);
    }

    public function executives(): JsonResponse
    {
        $staff = User::query()
            ->whereHas('roles', fn ($q) => $q->whereIn('slug', ['super-admin', 'admin', 'executive']))
            ->select('id', 'name', 'email', 'phone')
            ->get();

        return response()->json(['data' => $staff]);
    }

    public function customers(Request $request): JsonResponse
    {
        $customers = Customer::query()
            ->with(['user:id,name,email,phone', 'assignedExecutive:id,name'])
            ->withCount(['inquiries', 'siteVisits'])
            ->when($request->filled('q'), function ($q) use ($request) {
                $term = trim($request->input('q'));
                $q->whereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$term}%")->orWhere('email', 'like', "%{$term}%"));
            })
            ->latest()
            ->paginate((int) $request->input('per_page', 15));

        return response()->json($customers);
    }

    public function showCustomer(int $id): JsonResponse
    {
        $customer = Customer::with([
            'user.favorites.property:id,title,slug,price_display',
            'assignedExecutive:id,name,email',
            'inquiries',
            'siteVisits.property:id,title',
        ])->findOrFail($id);

        return response()->json(['data' => $customer]);
    }

    public function updateCustomer(Request $request, int $id): JsonResponse
    {
        $customer = Customer::findOrFail($id);
        $validated = $request->validate([
            'assigned_executive_id' => ['nullable', 'integer', 'exists:users,id'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $customer->update($validated);

        return response()->json(['data' => $customer->fresh(['user:id,name,email,phone', 'assignedExecutive:id,name'])]);
    }

    public function siteVisits(Request $request): JsonResponse
    {
        $visits = SiteVisit::query()
            ->with(['property:id,title,slug', 'project:id,name,slug', 'assignedExecutive:id,name,email'])
            ->when($request->filled('status') && $request->input('status') !== 'all', fn ($q) => $q->where('status', $request->input('status')))
            ->orderBy('scheduled_at')
            ->paginate((int) $request->input('per_page', 20));

        return response()->json($visits);
    }

    public function toggleVisitReminder(int $id): JsonResponse
    {
        $visit = SiteVisit::findOrFail($id);
        $visit->update(['reminder_sent' => ! $visit->reminder_sent]);

        return response()->json(['reminder_sent' => (bool) $visit->reminder_sent]);
    }
}
