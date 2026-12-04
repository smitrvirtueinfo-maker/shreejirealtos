"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Kanban,
  Table2,
  Download,
  Phone,
  Mail,
  MessageCircle,
  X,
  GripVertical,
} from "lucide-react";
import { API_BASE, adminFetch, getAdminToken } from "@/lib/adminApi";

const PIPELINE_STATUSES = [
  { id: "new", label: "New Lead", dot: "bg-sky-500" },
  { id: "contacted", label: "Contacted", dot: "bg-indigo-500" },
  { id: "interested", label: "Interested", dot: "bg-amber-500" },
  { id: "site_visit_scheduled", label: "Site Visit Scheduled", dot: "bg-purple-500" },
  { id: "negotiation", label: "Negotiation", dot: "bg-orange-500" },
  { id: "converted", label: "Converted", dot: "bg-emerald-500" },
  { id: "closed_lost", label: "Closed / Lost", dot: "bg-zinc-400" },
] as const;

interface LeadItem {
  id: number;
  reference_code: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  message: string;
  internal_notes?: string | null;
  follow_up_at?: string | null;
  assigned_executive_id?: number | null;
  assigned_executive?: { id: number; name: string } | null;
  property?: { id: number; title: string } | null;
  activities?: { id: number; activity_type: string; description: string; created_at: string }[];
  created_at: string;
}

interface ExecItem {
  id: number;
  name: string;
  email: string;
}

export default function AdminCrmPage() {
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [executives, setExecutives] = useState<ExecItem[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeLead, setActiveLead] = useState<LeadItem | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [draggedLeadId, setDraggedLeadId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);

  const loadLeads = useCallback(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (statusFilter !== "all") params.set("status", statusFilter);
    params.set("per_page", "50");

    adminFetch<{ data: LeadItem[] }>(`/admin/inquiries?${params.toString()}`)
      .then((r) => setLeads(r.data))
      .catch(() => {});
  }, [query, statusFilter]);

  useEffect(() => {
    loadLeads();
    adminFetch<{ data: ExecItem[] }>("/admin/executives")
      .then((r) => setExecutives(r.data))
      .catch(() => {});
  }, [loadLeads]);

  const updateLeadField = async (
    leadId: number,
    payload: Record<string, unknown>,
    closeAfter = false
  ) => {
    const res = await adminFetch<{ data: LeadItem }>(`/admin/inquiries/${leadId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (closeAfter) {
      setActiveLead(null);
    } else {
      setActiveLead(res.data);
    }
    loadLeads();
  };

  const moveLeadToStage = async (leadId: number, targetStatus: string) => {
    const current = leads.find((l) => l.id === leadId);
    if (!current || current.status === targetStatus) return;

    const previousLeads = leads;
    setMoveError(null);
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: targetStatus } : l))
    );

    try {
      const stageLabel =
        PIPELINE_STATUSES.find((s) => s.id === targetStatus)?.label ?? targetStatus;
      await adminFetch<{ data: LeadItem }>(`/admin/inquiries/${leadId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: targetStatus,
          activity_type: "status_change",
          activity_description: `Moved lead to ${stageLabel}.`,
        }),
      });
      loadLeads();
    } catch (err) {
      setLeads(previousLeads);
      setMoveError(
        err instanceof Error ? err.message : "Failed to move lead to new stage."
      );
    }
  };

  const openLeadDrawer = (lead: LeadItem) => {
    setActiveLead(lead);
    setNoteInput(lead.internal_notes ?? "");
    setFollowUpInput(lead.follow_up_at?.slice(0, 16) ?? "");
  };

  const handleExportCsv = async () => {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/admin/inquiries/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shreeji-leads-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            Enterprise Pipeline
          </span>
          <h1 className="font-editorial text-3xl font-semibold">Lead CRM</h1>
          <p className="mt-0.5 text-xs text-muted">
            Drag and drop lead cards across stages or use the quick stage selector.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setView("kanban")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              view === "kanban"
                ? "border-gold bg-gold text-white"
                : "border-line bg-surface text-ink hover:border-gold"
            }`}
          >
            <Kanban className="h-4 w-4" /> Kanban
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              view === "table"
                ? "border-gold bg-gold text-white"
                : "border-line bg-surface text-ink hover:border-gold"
            }`}
          >
            <Table2 className="h-4 w-4" /> Table
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-gold"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-line bg-surface p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, phone, reference..."
          className="h-10 min-w-[220px] flex-1 rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-line bg-canvas px-3.5 text-sm focus:border-gold focus:outline-none"
        >
          <option value="all">All Stages</option>
          {PIPELINE_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {moveError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600">
          {moveError}
        </div>
      )}

      {/* Kanban Board */}
      {view === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STATUSES.map((col) => {
            const colLeads = leads.filter((l) => l.status === col.id);
            const isDropTarget = dragOverCol === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverCol !== col.id) setDragOverCol(col.id);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setDragOverCol(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCol(null);
                  const idFromTransfer = Number(e.dataTransfer.getData("text/plain"));
                  const leadId = idFromTransfer || draggedLeadId;
                  setDraggedLeadId(null);
                  if (leadId) {
                    moveLeadToStage(leadId, col.id);
                  }
                }}
                className={`flex min-h-[420px] w-72 shrink-0 flex-col rounded-2xl border p-3.5 transition-all ${
                  isDropTarget
                    ? "border-gold bg-gold/5 ring-2 ring-gold/30"
                    : "border-line bg-surface"
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink">
                      {col.label}
                    </span>
                  </div>
                  <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                    {colLeads.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3">
                  {colLeads.length === 0 ? (
                    <div
                      className={`flex h-28 items-center justify-center rounded-xl border border-dashed text-xs ${
                        isDropTarget
                          ? "border-gold text-gold font-medium"
                          : "border-line text-muted"
                      }`}
                    >
                      {isDropTarget ? `Drop into ${col.label}` : "No leads in this stage"}
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedLeadId(lead.id);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(lead.id));
                        }}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverCol(null);
                        }}
                        onClick={() => openLeadDrawer(lead)}
                        className={`group cursor-grab rounded-xl border border-line bg-canvas p-3.5 transition-all hover:border-gold active:cursor-grabbing ${
                          draggedLeadId === lead.id ? "opacity-45 scale-[0.98]" : "opacity-100"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] uppercase text-gold">
                          <span className="font-semibold tracking-wider">
                            {lead.reference_code}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted">{lead.source}</span>
                            <GripVertical
                              className="h-3.5 w-3.5 text-muted opacity-60 group-hover:text-gold group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        <div className="mt-1.5 text-sm font-semibold text-ink">
                          {lead.name}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-muted">
                          {lead.property?.title ?? "General Advisory"}
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2.5">
                          <span className="truncate text-[11px] text-muted">
                            {lead.assigned_executive?.name ?? "Unassigned"}
                          </span>
                          <select
                            aria-label={`Change stage for ${lead.name}`}
                            value={lead.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              moveLeadToStage(lead.id, e.target.value);
                            }}
                            className="h-7 rounded-lg border border-line bg-surface px-2 text-[11px] font-medium text-ink focus:border-gold focus:outline-none"
                          >
                            {PIPELINE_STATUSES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Executive</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-canvas/50">
                  <td className="px-4 py-3 font-mono text-xs">{lead.reference_code}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-xs text-muted">{lead.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase text-gold">
                    {PIPELINE_STATUSES.find((s) => s.id === lead.status)?.label ?? lead.status}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {lead.assigned_executive?.name ?? "Unassigned"}
                  </td>
                  <td className="px-4 py-3 text-xs uppercase">{lead.source}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openLeadDrawer(lead)}
                      className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium hover:border-gold"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Lead Detail Drawer */}
      {activeLead && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLead(null);
          }}
        >
          <div className="h-full w-full max-w-lg space-y-6 overflow-y-auto bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-gold">
                  {activeLead.reference_code}
                </span>
                <h2 className="font-editorial text-2xl font-medium">{activeLead.name}</h2>
                <p className="text-xs text-muted">
                  {activeLead.email} &bull; {activeLead.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                aria-label="Close lead drawer"
                className="rounded-xl p-1.5 text-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Contact */}
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${activeLead.phone}`}
                onClick={() =>
                  updateLeadField(activeLead.id, {
                    activity_type: "call_logged",
                    activity_description: `Initiated outbound call to ${activeLead.phone}`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-medium hover:border-gold"
              >
                <Phone className="h-3.5 w-3.5 text-gold" /> Call &amp; Log
              </a>
              <a
                href={`https://wa.me/${activeLead.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-medium hover:border-gold"
              >
                <MessageCircle className="h-3.5 w-3.5 text-gold" /> WhatsApp
              </a>
              <a
                href={`mailto:${activeLead.email}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-xs font-medium hover:border-gold"
              >
                <Mail className="h-3.5 w-3.5 text-gold" /> Email
              </a>
            </div>

            {/* Pipeline Stage & Executive Assignment */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs uppercase text-muted">Pipeline Stage</label>
                <select
                  value={activeLead.status}
                  onChange={(e) => updateLeadField(activeLead.id, { status: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm"
                >
                  {PIPELINE_STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase text-muted">Sales Executive</label>
                <select
                  value={activeLead.assigned_executive_id ?? ""}
                  onChange={(e) =>
                    updateLeadField(activeLead.id, {
                      assigned_executive_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm"
                >
                  <option value="">Unassigned</option>
                  {executives.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Follow-up & Notes */}
            <div className="space-y-3 border-t border-line pt-4">
              <div>
                <label className="block text-xs uppercase text-muted">Follow-Up Reminder</label>
                <input
                  type="datetime-local"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted">Internal Notes</label>
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-canvas p-3 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateLeadField(
                    activeLead.id,
                    {
                      internal_notes: noteInput,
                      follow_up_at: followUpInput || null,
                      activity_type: "note",
                      activity_description: "Updated internal notes / follow-up reminder.",
                    },
                    true
                  )
                }
                className="rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-gold-hover"
              >
                Save Notes &amp; Reminder
              </button>
            </div>

            {/* Activity Timeline */}
            <div className="border-t border-line pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Lead Activity Log
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {activeLead.activities?.map((act) => (
                  <li key={act.id} className="border-l-2 border-gold py-1 pl-3">
                    <div className="font-medium">{act.description}</div>
                    <div className="text-muted">
                      {new Date(act.created_at).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
