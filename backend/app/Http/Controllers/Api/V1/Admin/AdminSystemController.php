<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Models\WebsiteSetting;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSystemController extends Controller
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function roles(): JsonResponse
    {
        return response()->json([
            'roles' => Role::with('permissions')->get(),
            'permissions' => Permission::all(),
        ]);
    }

    public function updateRolePermissions(Request $request, int $roleId): JsonResponse
    {
        $role = Role::findOrFail($roleId);
        $validated = $request->validate([
            'permission_ids' => ['required', 'array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ]);

        $role->permissions()->sync($validated['permission_ids']);
        $this->auditLog->record('role.permissions_updated', $role, null, $validated);

        return response()->json(['data' => $role->load('permissions')]);
    }

    public function users(): JsonResponse
    {
        $users = User::with('roles:id,name,slug')
            ->select('id', 'name', 'email', 'phone', 'is_active', 'last_login_at')
            ->latest()
            ->get();

        return response()->json(['data' => $users]);
    }

    public function createUser(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:180', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8'],
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => $validated['password'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $user->roles()->sync($validated['role_ids']);
        $this->auditLog->record('user.created', $user, null, ['role_ids' => $validated['role_ids']]);

        return response()->json(['data' => $user->load('roles:id,name,slug')], 201);
    }

    public function updateUserRoles(Request $request, int $userId): JsonResponse
    {
        $user = User::findOrFail($userId);
        $validated = $request->validate([
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user->roles()->sync($validated['role_ids']);
        if (isset($validated['is_active'])) {
            $user->update(['is_active' => $validated['is_active']]);
        }

        $this->auditLog->record('user.roles_updated', $user);

        return response()->json(['data' => $user->fresh('roles:id,name,slug')]);
    }

    public function settings(): JsonResponse
    {
        $settings = WebsiteSetting::all()->map(function ($item) {
            if ($item->group === 'secrets' && is_array($item->value)) {
                $masked = array_map(fn () => '••••••••', $item->value);
                $item->value = $masked;
            }
            return $item;
        });

        return response()->json(['data' => $settings]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:120'],
            'group' => ['required', 'string', 'max:60'],
            'value' => ['required', 'array'],
        ]);

        $setting = WebsiteSetting::updateOrCreate(
            ['key' => $validated['key']],
            ['group' => $validated['group'], 'value' => $validated['value']]
        );

        $this->auditLog->record('settings.updated', $setting);

        return response()->json(['data' => $setting]);
    }
}
