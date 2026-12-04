<?php

namespace App\Services;

use App\Jobs\SendInquiryNotificationJob;
use App\Models\Inquiry;
use App\Models\LeadActivity;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InquiryService
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function create(array $data, ?User $user = null, ?string $ip = null): Inquiry
    {
        $fingerprint = hash(
            'sha256',
            strtolower(trim($data['email'])) . '|' . ($data['property_id'] ?? '0') . '|' . ($data['project_id'] ?? '0') . '|' . strtolower(trim($data['message']))
        );

        // Duplicate / spam prevention within 15 minutes
        $recentDuplicate = Inquiry::query()
            ->where('fingerprint_hash', $fingerprint)
            ->where('created_at', '>=', now()->subMinutes(15))
            ->exists();

        if ($recentDuplicate) {
            throw ValidationException::withMessages([
                'message' => ['A similar inquiry was already submitted recently. Our advisory team will respond shortly.'],
            ]);
        }

        $inquiry = Inquiry::create([
            'reference_code' => 'SR-' . strtoupper(Str::random(7)),
            'customer_id' => $user?->customer?->id,
            'property_id' => $data['property_id'] ?? null,
            'project_id' => $data['project_id'] ?? null,
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'interest' => $data['interest'] ?? 'General Advisory',
            'message' => $data['message'],
            'source' => $data['source'] ?? 'website',
            'status' => 'new',
            'preferred_visit_date' => $data['preferred_visit_date'] ?? null,
            'fingerprint_hash' => $fingerprint,
            'ip_address' => $ip,
        ]);

        LeadActivity::create([
            'inquiry_id' => $inquiry->id,
            'actor_id' => $user?->id,
            'activity_type' => 'created',
            'description' => 'Inquiry captured from ' . ($data['source'] ?? 'website'),
        ]);

        $this->auditLog->record('inquiry.created', $inquiry, null, [
            'reference_code' => $inquiry->reference_code,
            'email' => $inquiry->email,
        ]);

        SendInquiryNotificationJob::dispatch($inquiry);

        return $inquiry->load(['property', 'project', 'assignedExecutive']);
    }
}
