<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Builder;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminBuilderController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function index(): JsonResponse
    {
        $builders = Builder::withCount('projects')->latest()->get();
        return response()->json(['data' => $builders]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'rera_registration_no' => ['nullable', 'string', 'max:120'],
            'website' => ['nullable', 'url', 'max:255'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'logo_url' => ['nullable', 'string', 'max:500'],
            'established_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'description' => ['nullable', 'string'],
            'is_verified' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . Str::lower(Str::random(4));
        $builder = Builder::create($validated);
        $this->auditLog->record('builder.created', $builder);

        return response()->json(['data' => $builder], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $builder = Builder::findOrFail($id);
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'rera_registration_no' => ['nullable', 'string', 'max:120'],
            'website' => ['nullable', 'url', 'max:255'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string'],
            'is_verified' => ['sometimes', 'boolean'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $builder->update($validated);
        $this->auditLog->record('builder.updated', $builder);

        return response()->json(['data' => $builder->fresh()]);
    }

    public function destroy(int $id): JsonResponse
    {
        $builder = Builder::findOrFail($id);
        $builder->delete();
        $this->auditLog->record('builder.deleted', $builder);

        return response()->json(['message' => 'Builder deleted.']);
    }
}
