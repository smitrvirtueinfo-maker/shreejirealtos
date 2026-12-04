"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Building, Layers } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface UnitItem {
  id: number;
  unit_number: string;
  configuration: string;
  super_builtup_area_sqft: number;
  price: number;
  availability_status: string;
}

interface FloorItem {
  id: number;
  floor_number: number;
  label: string;
  units?: UnitItem[];
}

interface BuildingItem {
  id: number;
  name: string;
  code: string;
  total_floors: number;
  floors?: FloorItem[];
}

interface ProjectItem {
  id: number;
  name: string;
  slug: string;
  type: string;
  status: string;
  locality?: string;
  buildings?: BuildingItem[];
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedFloorId, setSelectedFloorId] = useState<number | null>(null);
  const [bulkPrefix, setBulkPrefix] = useState("U-");
  const [bulkStart, setBulkStart] = useState(201);
  const [bulkCount, setBulkCount] = useState(3);
  const [bulkConfig, setBulkConfig] = useState("4 BHK");
  const [bulkArea, setBulkArea] = useState(4400);
  const [bulkPrice, setBulkPrice] = useState(52000000);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProjects = useCallback(() => {
    adminFetch<{ data: ProjectItem[] }>("/admin/projects")
      .then((res) => setProjects(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleBulkCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFloorId) return;

    const units = Array.from({ length: bulkCount }, (_, idx) => ({
      unit_number: `${bulkPrefix}${bulkStart + idx}`,
      configuration: bulkConfig,
      super_builtup_area_sqft: bulkArea,
      price: bulkPrice,
      facing: "East",
    }));

    const res = await adminFetch<{ count: number }>(
      `/admin/floors/${selectedFloorId}/units/bulk`,
      {
        method: "POST",
        body: JSON.stringify({ units }),
      }
    );
    setNotice(`Created ${res.count} units on floor #${selectedFloorId}.`);
    setSelectedFloorId(null);
    loadProjects();
  };

  const toggleUnitStatus = async (unit: UnitItem) => {
    const next = unit.availability_status === "available" ? "reserved" : "available";
    await adminFetch(`/admin/units/${unit.id}`, {
      method: "PATCH",
      body: JSON.stringify({ availability_status: next }),
    });
    loadProjects();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Development Hierarchy
        </span>
        <h1 className="font-editorial text-3xl font-medium">
          Projects, Buildings, Floors &amp; Units
        </h1>
      </div>

      {notice && (
        <div className="border border-gold/40 bg-gold/10 px-4 py-3 text-xs">
          {notice}
        </div>
      )}

      <div className="space-y-6">
        {projects.map((proj) => (
          <div key={proj.id} className="border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2 className="font-editorial text-2xl font-medium">{proj.name}</h2>
                <p className="text-xs text-muted">
                  {proj.type} &bull; {proj.locality} &bull; {proj.status}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {proj.buildings?.map((b) => (
                <div key={b.id} className="border border-line bg-canvas p-4 space-y-3">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Building className="h-4 w-4 text-gold" />
                    <span>
                      {b.name} ({b.code})
                    </span>
                  </div>

                  {b.floors?.map((f) => (
                    <div key={f.id} className="border border-line bg-surface p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                          <Layers className="h-3.5 w-3.5 text-gold" />
                          {f.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedFloorId(f.id)}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-gold hover:underline"
                        >
                          <Plus className="h-3 w-3" /> Bulk Add Units
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {f.units?.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => toggleUnitStatus(u)}
                            title="Click to toggle available / reserved"
                            className={`border px-2.5 py-1 text-[11px] ${
                              u.availability_status === "available"
                                ? "border-emerald-600/40 bg-emerald-500/10 text-emerald-700"
                                : "border-amber-600/40 bg-amber-500/10 text-amber-700"
                            }`}
                          >
                            {u.unit_number} ({u.availability_status})
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bulk Unit Creation Modal */}
      {selectedFloorId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleBulkCreate}
            className="w-full max-w-md space-y-4 border border-line bg-surface p-6 shadow-2xl text-sm"
          >
            <h3 className="font-editorial text-2xl">Bulk Create Units (Floor #{selectedFloorId})</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs uppercase text-muted">Prefix</label>
                <input
                  value={bulkPrefix}
                  onChange={(e) => setBulkPrefix(e.target.value)}
                  className="mt-1 h-10 w-full border border-line bg-canvas px-2"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted">Start #</label>
                <input
                  type="number"
                  value={bulkStart}
                  onChange={(e) => setBulkStart(Number(e.target.value))}
                  className="mt-1 h-10 w-full border border-line bg-canvas px-2"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted">Count</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={bulkCount}
                  onChange={(e) => setBulkCount(Number(e.target.value))}
                  className="mt-1 h-10 w-full border border-line bg-canvas px-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase text-muted">Config</label>
                <input
                  value={bulkConfig}
                  onChange={(e) => setBulkConfig(e.target.value)}
                  className="mt-1 h-10 w-full border border-line bg-canvas px-2"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-muted">Area (sq.ft.)</label>
                <input
                  type="number"
                  value={bulkArea}
                  onChange={(e) => setBulkArea(Number(e.target.value))}
                  className="mt-1 h-10 w-full border border-line bg-canvas px-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase text-muted">Price (INR)</label>
              <input
                type="number"
                value={bulkPrice}
                onChange={(e) => setBulkPrice(Number(e.target.value))}
                className="mt-1 h-10 w-full border border-line bg-canvas px-2"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedFloorId(null)}
                className="border border-line px-4 py-2 text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-gold px-4 py-2 text-xs font-semibold uppercase text-[#17191B]"
              >
                Create {bulkCount} Units
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
