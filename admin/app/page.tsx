"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileEdit,
  Briefcase,
  Layers,
  Inbox,
  TrendingUp,
  CalendarClock,
  Award,
  ArrowUpRight,
  Activity,
} from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface DashboardData {
  kpis: {
    total_properties: number;
    published_properties: number;
    draft_properties: number;
    total_projects: number;
    available_units: number;
    new_inquiries: number;
    active_leads: number;
    site_visits: number;
    converted_leads: number;
  };
  charts: {
    lead_sources: { source: string; total: number }[];
    monthly_inquiries: { month: string; total: number }[];
    property_categories: { category: string; total: number }[];
  };
  recent_inquiries: {
    id: number;
    reference_code: string;
    name: string;
    email: string;
    status: string;
    created_at: string;
    property?: { title: string } | null;
  }[];
  upcoming_visits: {
    id: number;
    reference_code: string;
    visitor_name: string;
    scheduled_at: string;
    status: string;
    property?: { title: string } | null;
    project?: { name: string } | null;
  }[];
  recent_activities: {
    id: number;
    action: string;
    created_at: string;
    user?: { name: string } | null;
  }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<DashboardData>("/admin/dashboard")
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load analytics."));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-72 animate-pulse rounded-2xl bg-surface" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-line bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  const heroCards = [
    {
      label: "Total Portfolio",
      value: data.kpis.total_properties,
      sub: `${data.kpis.published_properties} live · ${data.kpis.draft_properties} draft`,
      href: "/properties",
      icon: Building2,
      accent: "bg-gold/12 text-gold",
    },
    {
      label: "Active Leads",
      value: data.kpis.active_leads,
      sub: `${data.kpis.new_inquiries} new inquiries awaiting review`,
      href: "/crm",
      icon: TrendingUp,
      accent: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Site Visits",
      value: data.kpis.site_visits,
      sub: "Scheduled client inspections",
      href: "/site-visits",
      icon: CalendarClock,
      accent: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    },
    {
      label: "Converted Deals",
      value: data.kpis.converted_leads,
      sub: "Closed advisory mandates",
      href: "/crm",
      icon: Award,
      accent: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    },
  ];

  const secondaryStrip = [
    { label: "Published", value: data.kpis.published_properties, icon: CheckCircle2 },
    { label: "Drafts", value: data.kpis.draft_properties, icon: FileEdit },
    { label: "Projects", value: data.kpis.total_projects, icon: Briefcase },
    { label: "Available Units", value: data.kpis.available_units, icon: Layers },
    { label: "New Inquiries", value: data.kpis.new_inquiries, icon: Inbox },
  ];

  const maxCat = Math.max(1, ...data.charts.property_categories.map((c) => c.total));
  const maxSource = Math.max(1, ...data.charts.lead_sources.map((s) => s.total));
  const maxMonth = Math.max(1, ...data.charts.monthly_inquiries.map((m) => m.total));

  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      {/* Executive Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Real-Time Telemetry</span>
          </div>
          <h1 className="mt-2.5 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
            Executive Dashboard
          </h1>
          <p className="mt-1 text-xs text-muted">
            Portfolio inventory, client pipeline, and site inspection activity across Ahmedabad.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/properties"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-5 text-xs font-semibold uppercase tracking-wider text-ink shadow-2xs transition-all hover:border-gold hover:text-gold"
          >
            Manage Properties
          </Link>
          <Link
            href="/crm"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-[0_8px_20px_-6px_rgba(241,89,44,0.6)] transition-all hover:bg-gold-hover"
          >
            <span>Open Lead CRM</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Primary 4 Hero KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {heroCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.08)] transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_14px_32px_-14px_rgba(15,23,42,0.16)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {card.label}
                  </span>
                  <div className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-ink">
                    {card.value}
                  </div>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <span>{card.sub}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Compact Operational Metrics Strip */}
      <div className="grid grid-cols-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {secondaryStrip.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center justify-between px-5 py-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  {item.label}
                </div>
                <div className="mt-1 text-xl font-semibold text-ink">{item.value}</div>
              </div>
              <Icon className="h-4 w-4 text-gold/80" aria-hidden="true" />
            </div>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Property Categories</h2>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Inventory
            </span>
          </div>
          <div className="mt-5 space-y-3.5">
            {data.charts.property_categories.length === 0 ? (
              <p className="text-xs text-muted">No category data yet.</p>
            ) : (
              data.charts.property_categories.map((c) => (
                <div key={c.category}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{c.category}</span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink">
                      {c.total}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold to-amber-500 transition-all"
                      style={{ width: `${(c.total / maxCat) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Lead Sources</h2>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Channels
            </span>
          </div>
          <div className="mt-5 space-y-3.5">
            {data.charts.lead_sources.length === 0 ? (
              <p className="text-xs text-muted">No inquiries recorded yet.</p>
            ) : (
              data.charts.lead_sources.map((s) => (
                <div key={s.source}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium uppercase tracking-wide text-ink">{s.source}</span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink">
                      {s.total}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold to-amber-500 transition-all"
                      style={{ width: `${(s.total / maxSource) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Monthly Inquiries</h2>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Trend
            </span>
          </div>
          <div className="mt-5 space-y-3.5">
            {data.charts.monthly_inquiries.length === 0 ? (
              <p className="text-xs text-muted">No monthly inquiry data yet.</p>
            ) : (
              data.charts.monthly_inquiries.map((m) => (
                <div key={m.month}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{m.month}</span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink">
                      {m.total}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold to-amber-500 transition-all"
                      style={{ width: `${(m.total / maxMonth) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Inquiries, Upcoming Visits, Recent Activities */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Recent Inquiries</h2>
            <Link
              href="/crm"
              className="rounded-full bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold transition-colors hover:bg-gold hover:text-white"
            >
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line text-xs">
            {data.recent_inquiries.length === 0 ? (
              <li className="py-6 text-center text-muted">No inquiries yet.</li>
            ) : (
              data.recent_inquiries.map((inq) => (
                <li key={inq.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{inq.name}</span>
                    <span className="rounded-full bg-gold/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                      {inq.status}
                    </span>
                  </div>
                  <div className="mt-1 text-muted">
                    {inq.reference_code} &bull; {inq.property?.title ?? "General Advisory"}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Upcoming Site Visits</h2>
            <Link
              href="/site-visits"
              className="rounded-full bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold transition-colors hover:bg-gold hover:text-white"
            >
              Calendar
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line text-xs">
            {data.upcoming_visits.length === 0 ? (
              <li className="py-6 text-center text-muted">No upcoming visits scheduled.</li>
            ) : (
              data.upcoming_visits.map((v) => (
                <li key={v.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{v.visitor_name}</span>
                    <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {v.status}
                    </span>
                  </div>
                  <div className="mt-1 text-muted">
                    {new Date(v.scheduled_at).toLocaleString()} &bull;{" "}
                    {v.property?.title ?? v.project?.name ?? "Site"}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">Recent Audit Activity</h2>
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Log
            </span>
          </div>
          <ul className="mt-4 space-y-3 text-xs">
            {data.recent_activities.length === 0 ? (
              <li className="py-6 text-center text-muted">No audit logs yet.</li>
            ) : (
              data.recent_activities.map((act) => (
                <li key={act.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" />
                  <div className="min-w-0 flex-1 border-b border-line pb-2.5 last:border-b-0">
                    <div className="font-medium text-ink">{act.action}</div>
                    <div className="mt-0.5 text-muted">
                      {act.user?.name ?? "System"} &bull;{" "}
                      {new Date(act.created_at).toLocaleString()}
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
