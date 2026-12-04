"use client";

import React, { useEffect, useState, useCallback } from "react";
import { UserPlus, X, ShieldCheck } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface PermissionItem {
  id: number;
  name: string;
  slug: string;
}

interface RoleItem {
  id: number;
  name: string;
  slug: string;
  permissions: PermissionItem[];
}

interface StaffUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  is_active: boolean;
  roles: { id: number; name: string; slug: string }[];
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminFetch<{ roles: RoleItem[]; permissions: PermissionItem[] }>("/admin/roles")
      .then((r) => {
        setRoles(r.roles);
        setPermissions(r.permissions);
        if (r.roles.length > 0 && selectedRoleId === "") {
          const defaultRole =
            r.roles.find((role) => role.slug !== "super-admin") ?? r.roles[0];
          setSelectedRoleId(defaultRole.id);
        }
      })
      .catch(() => {});
    adminFetch<{ data: StaffUser[] }>("/admin/users")
      .then((r) => setUsers(r.data))
      .catch(() => {});
  }, [selectedRoleId]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePermission = async (role: RoleItem, permId: number) => {
    const has = role.permissions.some((p) => p.id === permId);
    const nextIds = has
      ? role.permissions.filter((p) => p.id !== permId).map((p) => p.id)
      : [...role.permissions.map((p) => p.id), permId];

    await adminFetch(`/admin/roles/${role.id}/permissions`, {
      method: "PUT",
      body: JSON.stringify({ permission_ids: nextIds }),
    });
    load();
  };

  const handleChangeUserRole = async (userId: number, roleId: number) => {
    await adminFetch(`/admin/users/${userId}/roles`, {
      method: "PATCH",
      body: JSON.stringify({ role_ids: [roleId] }),
    });
    load();
  };

  const handleToggleUserActive = async (user: StaffUser) => {
    const roleIds = user.roles.map((r) => r.id);
    if (roleIds.length === 0) return;
    await adminFetch(`/admin/users/${user.id}/roles`, {
      method: "PATCH",
      body: JSON.stringify({
        role_ids: roleIds,
        is_active: !user.is_active,
      }),
    });
    load();
  };

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoleId) {
      setFormError("Please select a role.");
      return;
    }
    setSaving(true);
    setFormError(null);

    try {
      await adminFetch("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          phone: phone || null,
          password,
          role_ids: [Number(selectedRoleId)],
          is_active: true,
        }),
      });
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setAddModalOpen(false);
      load();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to create team member."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            RBAC Governance
          </span>
          <h1 className="font-editorial text-3xl font-semibold">
            Roles &amp; Access
          </h1>
          <p className="mt-1 text-xs text-muted">
            Manage team members, assign roles, and configure module permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setAddModalOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-[0_8px_20px_-6px_rgba(241,89,44,0.55)] transition-colors hover:bg-gold-hover"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Add Person</span>
        </button>
      </div>

      {/* Staff Users Directory */}
      <div className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold">Team &amp; User Directory</h2>
            <p className="text-xs text-muted">
              {users.length} registered {users.length === 1 ? "account" : "accounts"}
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-line text-sm">
          {users.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">No users found.</p>
          ) : (
            users.map((u) => {
              const currentRoleId = u.roles[0]?.id ?? "";
              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      <span>{u.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          u.is_active
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            : "bg-zinc-500/15 text-muted"
                        }`}
                      >
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-muted">
                      {u.email}
                      {u.phone ? ` · ${u.phone}` : ""}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label={`Role for ${u.name}`}
                      value={currentRoleId}
                      onChange={(e) => {
                        if (e.target.value) {
                          handleChangeUserRole(u.id, Number(e.target.value));
                        }
                      }}
                      className="h-9 rounded-xl border border-line bg-canvas px-3 text-xs font-medium text-ink focus:border-gold focus:outline-none"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleToggleUserActive(u)}
                      className="h-9 rounded-xl border border-line px-3 text-xs font-medium text-ink transition-colors hover:border-gold"
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Role Permission Matrix */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-semibold">Role Permission Matrix</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-canvas uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Permission</th>
              {roles.map((r) => (
                <th key={r.id} className="px-4 py-3 text-center">
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {permissions.map((perm) => (
              <tr key={perm.id} className="hover:bg-canvas/50">
                <td className="px-4 py-2.5 font-medium">{perm.name}</td>
                {roles.map((role) => {
                  const checked = role.permissions.some((p) => p.id === perm.id);
                  return (
                    <td key={role.id} className="px-4 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={role.slug === "super-admin"}
                        onChange={() => togglePermission(role, perm.id)}
                        className="accent-gold"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Person Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Team Access
                </span>
                <h2 className="font-editorial text-2xl font-semibold">Add New Person</h2>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePerson} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@shreejirealtors.com"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98250 00000"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Temporary Password * (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Assign Role *
                </label>
                <select
                  required
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="h-10 rounded-full border border-line px-5 text-xs font-semibold uppercase tracking-wider text-ink hover:border-gold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-full bg-gold px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-gold-hover disabled:opacity-60"
                >
                  {saving ? "Adding..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
