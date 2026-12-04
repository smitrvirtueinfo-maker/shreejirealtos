"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Check, XCircle, BellRing } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface VisitRow {
  id: number;
  reference_code: string;
  visitor_name: string;
  visitor_email: string;
  visitor_phone: string;
  scheduled_at: string;
  status: string;
  reminder_sent: boolean;
  property?: { title: string } | null;
  project?: { name: string } | null;
  assigned_executive?: { name: string } | null;
}

export default function AdminSiteVisitsPage() {
  const [visits, setVisits] = useState<VisitRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  const loadVisits = useCallback(() => {
    const q = statusFilter !== "all" ? `?status=${statusFilter}` : "";
    adminFetch<{ data: VisitRow[] }>(`/admin/site-visits${q}`)
      .then((r) => setVisits(r.data))
      .catch(() => {});
  }, [statusFilter]);

  useEffect(() => {
    loadVisits();
  }, [loadVisits]);

  const confirmVisit = async (id: number) => {
    await adminFetch(`/admin/site-visits/${id}/confirm`, { method: "PATCH" });
    loadVisits();
  };

  const cancelVisit = async (id: number) => {
    await adminFetch(`/site-visits/${id}/cancel`, {
      method: "PATCH",
      body: JSON.stringify({ reason: "Cancelled by admin desk" }),
    });
    loadVisits();
  };

  const toggleReminder = async (id: number) => {
    await adminFetch(`/admin/site-visits/${id}/reminder`, { method: "PATCH" });
    loadVisits();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            Appointment Desk
          </span>
          <h1 className="font-editorial text-3xl font-medium">Site Visits</h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 border border-line bg-surface px-3 text-sm"
        >
          <option value="all">All Visits</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="rescheduled">Rescheduled</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Ref</th>
              <th className="px-4 py-3">Visitor</th>
              <th className="px-4 py-3">Property / Project</th>
              <th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visits.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  No site visits found.
                </td>
              </tr>
            ) : (
              visits.map((v) => (
                <tr key={v.id} className="hover:bg-canvas/50">
                  <td className="px-4 py-3 font-mono text-xs">{v.reference_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{v.visitor_name}</div>
                    <div className="text-xs text-muted">{v.visitor_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {v.property?.title ?? v.project?.name ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {new Date(v.scheduled_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs uppercase text-gold">{v.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => confirmVisit(v.id)}
                        title="Confirm"
                        className="border border-line p-1.5 text-emerald-600 hover:border-emerald-600"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReminder(v.id)}
                        title="Toggle reminder sent"
                        className={`border border-line p-1.5 ${
                          v.reminder_sent ? "text-gold border-gold" : "text-muted"
                        }`}
                      >
                        <BellRing className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => cancelVisit(v.id)}
                        title="Cancel"
                        className="border border-line p-1.5 text-red-600 hover:border-red-600"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
