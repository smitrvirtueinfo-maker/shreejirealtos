"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  HardHat,
  Users,
  CalendarClock,
  FileText,
  ImageIcon,
  SearchCode,
  ShieldCheck,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  Briefcase,
  Box,
} from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  perm: string;
  group: "Overview" | "Inventory & 3D" | "CRM & Clients" | "Publishing & System";
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard.view", group: "Overview" },
  { href: "/properties", label: "Properties", icon: Building2, perm: "properties.manage", group: "Inventory & 3D" },
  { href: "/projects", label: "Projects & Units", icon: Briefcase, perm: "projects.manage", group: "Inventory & 3D" },
  { href: "/3d-studio", label: "3D Studio", icon: Box, perm: "projects.manage", group: "Inventory & 3D" },
  { href: "/builders", label: "Builders", icon: HardHat, perm: "builders.manage", group: "Inventory & 3D" },
  { href: "/crm", label: "Lead CRM", icon: FolderKanban, perm: "inquiries.manage", group: "CRM & Clients" },
  { href: "/customers", label: "Customers", icon: Users, perm: "customers.manage", group: "CRM & Clients" },
  { href: "/site-visits", label: "Site Visits", icon: CalendarClock, perm: "site-visits.manage", group: "CRM & Clients" },
  { href: "/cms", label: "CMS Content", icon: FileText, perm: "cms.manage", group: "Publishing & System" },
  { href: "/media", label: "Media Library", icon: ImageIcon, perm: "media.upload", group: "Publishing & System" },
  { href: "/seo", label: "SEO Manager", icon: SearchCode, perm: "seo.manage", group: "Publishing & System" },
  { href: "/roles", label: "Roles & Access", icon: ShieldCheck, perm: "roles.manage", group: "Publishing & System" },
  { href: "/settings", label: "System Settings", icon: Settings, perm: "settings.manage", group: "Publishing & System" },
];

const NAV_GROUPS: NavItem["group"][] = [
  "Overview",
  "Inventory & 3D",
  "CRM & Clients",
  "Publishing & System",
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout, hasPermission } = useAdminAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-gold border-t-transparent" />
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(item.perm));
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    router.push(`/properties?q=${encodeURIComponent(globalSearch.trim())}`);
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden flex-col border-r border-white/10 bg-sidebar text-white transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1 shadow-sm">
                <img
                  src="/branding/logos/shreeji-official-logo.png"
                  alt="Shreeji Realtors"
                  className="h-6 w-auto object-contain"
                />
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-3.5">
          {NAV_GROUPS.map((group) => {
            const items = visibleNav.filter((i) => i.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="space-y-1">
                {!collapsed && (
                  <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                    {group}
                  </div>
                )}
                {items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-all ${
                        active
                          ? "bg-gold text-white font-semibold shadow-[0_6px_18px_-6px_rgba(241,89,44,0.65)]"
                          : "text-white/70 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active ? "text-white" : "text-white/55 group-hover:text-gold"
                        }`}
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-gold"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-sidebar text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1">
                <img
                  src="/branding/logos/shreeji-official-logo.png"
                  alt="Shreeji Realtors"
                  className="h-6 w-auto object-contain"
                />
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-xl p-2 text-white/70 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                      active
                        ? "bg-gold text-white font-semibold"
                        : "text-white/75 hover:bg-white/8"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas/70 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search properties, leads, slugs..."
                className="h-10 w-72 rounded-full border border-line bg-canvas/80 pl-10 pr-4 text-xs transition-colors focus:border-gold focus:bg-surface focus:outline-none lg:w-96"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live API
            </span>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle light or dark theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas/60 transition-colors hover:border-gold"
            >
              {dark ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4 text-muted" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas/60 transition-colors hover:border-gold"
              >
                <Bell className="h-4 w-4 text-muted" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-surface p-4 shadow-xl">
                  <div className="text-xs font-semibold uppercase tracking-wider text-gold">
                    System Notifications
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Connected to live Laravel API v1. New leads and site visits appear on the Dashboard &amp; Lead CRM.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 border-l border-line pl-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-xs font-bold text-white shadow-xs">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <div className="text-xs font-semibold leading-tight text-ink">{user.name}</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gold">
                  {user.roles.join(", ")}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
