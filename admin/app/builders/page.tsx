"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface BuilderItem {
  id: number;
  name: string;
  rera_registration_no?: string;
  email?: string;
  website?: string;
  is_verified: boolean;
  is_published: boolean;
  projects_count?: number;
}

export default function AdminBuildersPage() {
  const [builders, setBuilders] = useState<BuilderItem[]>([]);
  const [name, setName] = useState("");
  const [rera, setRera] = useState("");
  const [email, setEmail] = useState("");

  const load = useCallback(() => {
    adminFetch<{ data: BuilderItem[] }>("/admin/builders")
      .then((r) => setBuilders(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await adminFetch("/admin/builders", {
      method: "POST",
      body: JSON.stringify({
        name,
        rera_registration_no: rera || null,
        email: email || null,
        is_verified: true,
        is_published: true,
      }),
    });
    setName("");
    setRera("");
    setEmail("");
    load();
  };

  const handleDelete = async (id: number) => {
    await adminFetch(`/admin/builders/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Developer Directory
        </span>
        <h1 className="font-editorial text-3xl font-medium">Builder Partners</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end"
      >
        <div>
          <label className="block text-xs uppercase text-muted">Builder Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">RERA Registration</label>
          <input
            value={rera}
            onChange={(e) => setRera(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Contact Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
        >
          <Plus className="h-4 w-4" /> Add Builder
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {builders.map((b) => (
          <div key={b.id} className="flex items-start justify-between border border-line bg-surface p-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-editorial text-2xl font-medium">{b.name}</h2>
                {b.is_verified && <CheckCircle2 className="h-4 w-4 text-gold" />}
              </div>
              <p className="mt-1 text-xs text-muted">
                RERA: {b.rera_registration_no ?? "Pending"} &bull; Projects: {b.projects_count ?? 0}
              </p>
              {b.email && <p className="mt-1 text-xs text-muted">{b.email}</p>}
            </div>
            <button
              type="button"
              onClick={() => handleDelete(b.id)}
              aria-label="Delete builder"
              className="p-2 text-red-600 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
