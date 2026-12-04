"use client";

import React, { useEffect, useState, useCallback } from "react";
import { UserRound, X } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface CustomerRow {
  id: number;
  phone?: string;
  city: string;
  preferred_purpose?: string;
  notes?: string;
  inquiries_count?: number;
  site_visits_count?: number;
  user: { id: number; name: string; email: string; phone?: string };
  assigned_executive?: { id: number; name: string } | null;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const load = useCallback(() => {
    const q = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    adminFetch<{ data: CustomerRow[] }>(`/admin/customers${q}`)
      .then((r) => setCustomers(r.data))
      .catch(() => {});
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = async (id: number) => {
    const res = await adminFetch<{ data: Record<string, unknown> }>(`/admin/customers/${id}`);
    setSelected(res.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Client Directory
        </span>
        <h1 className="font-editorial text-3xl font-medium">Customers</h1>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search customers by name or email..."
        className="h-10 w-full max-w-md border border-line bg-surface px-3 text-sm"
      />

      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Inquiries</th>
              <th className="px-4 py-3">Site Visits</th>
              <th className="px-4 py-3">Executive</th>
              <th className="px-4 py-3 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-canvas/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{c.user.name}</div>
                  <div className="text-xs text-muted">{c.user.email}</div>
                </td>
                <td className="px-4 py-3 text-xs">{c.city}</td>
                <td className="px-4 py-3 text-xs">{c.inquiries_count ?? 0}</td>
                <td className="px-4 py-3 text-xs">{c.site_visits_count ?? 0}</td>
                <td className="px-4 py-3 text-xs">
                  {c.assigned_executive?.name ?? "Unassigned"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openDetail(c.id)}
                    className="border border-line px-3 py-1 text-xs hover:border-gold"
                  >
                    View 360&deg;
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto border border-line bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <UserRound className="h-5 w-5 text-gold" />
                <h2 className="font-editorial text-2xl">
                  {(selected.user as Record<string, unknown>)?.name as string}
                </h2>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-xs space-y-2">
              <p>
                <strong>Email:</strong>{" "}
                {(selected.user as Record<string, unknown>)?.email as string}
              </p>
              <p>
                <strong>Inquiries:</strong>{" "}
                {Array.isArray(selected.inquiries) ? selected.inquiries.length : 0}
              </p>
              <p>
                <strong>Site Visits:</strong>{" "}
                {Array.isArray(selected.site_visits) ? selected.site_visits.length : 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
