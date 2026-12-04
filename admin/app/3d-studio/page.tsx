"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Upload, Globe, Box } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface Asset3D {
  id: number;
  title: string;
  format: string;
  file_url: string;
  building_id?: number | null;
  is_active: boolean;
  is_demo_model: boolean;
  building?: { id: number; name: string; code: string } | null;
}

interface VirtualTourRow {
  id: number;
  title: string;
  provider: string;
  tour_url: string;
  is_active: boolean;
}

export default function AdminThreeDStudioPage() {
  const [assets, setAssets] = useState<Asset3D[]>([]);
  const [tours, setTours] = useState<VirtualTourRow[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [projectId, setProjectId] = useState("1");
  const [tourTitle, setTourTitle] = useState("");
  const [tourUrl, setTourUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    adminFetch<{ assets: Asset3D[]; virtual_tours: VirtualTourRow[] }>("/admin/3d-assets")
      .then((r) => {
        setAssets(r.assets);
        setTours(r.virtual_tours);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUploadGlb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mediable_type", "project");
      fd.append("mediable_id", projectId);
      fd.append("media_type", "model_3d");
      fd.append("title", file.name);
      await adminFetch("/admin/media/upload", { method: "POST", body: fd });
      setFile(null);
      load();
    } finally {
      setUploading(false);
    }
  };

  const togglePublish = async (asset: Asset3D) => {
    await adminFetch(`/admin/3d-assets/${asset.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !asset.is_active }),
    });
    load();
  };

  const handleCreateTour = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch("/admin/virtual-tours", {
      method: "POST",
      body: JSON.stringify({
        project_id: Number(projectId),
        title: tourTitle,
        tour_url: tourUrl,
        provider: "panorama",
      }),
    });
    setTourTitle("");
    setTourUrl("");
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Spatial Asset Management
        </span>
        <h1 className="font-editorial text-3xl font-medium">3D Studio &amp; Virtual Tours</h1>
      </div>

      {/* Upload GLB/GLTF */}
      <form
        onSubmit={handleUploadGlb}
        className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-3 sm:items-end"
      >
        <div>
          <label className="block text-xs uppercase text-muted">
            Upload GLB / GLTF Model
          </label>
          <input
            type="file"
            accept=".glb,.gltf"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-xs"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Project ID</label>
          <input
            type="number"
            min={1}
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex h-10 items-center justify-center gap-2 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload 3D Model"}</span>
        </button>
      </form>

      {/* 3D Assets List */}
      <div className="border border-line bg-surface p-6">
        <h2 className="font-editorial text-2xl font-medium">3D Models</h2>
        <div className="mt-4 divide-y divide-line text-sm">
          {assets.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <Box className="h-5 w-5 text-gold" />
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs text-muted uppercase">
                    {a.format} &bull; {a.is_demo_model ? "Demo Model" : "Developer CAD"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => togglePublish(a)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase ${
                  a.is_active
                    ? "bg-emerald-500/15 text-emerald-700"
                    : "bg-amber-500/15 text-amber-700"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                {a.is_active ? "Published" : "Unpublished"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Virtual Tours */}
      <div className="border border-line bg-surface p-6 space-y-4">
        <h2 className="font-editorial text-2xl font-medium">360&deg; Virtual Tours</h2>
        <form onSubmit={handleCreateTour} className="grid gap-3 sm:grid-cols-3 sm:items-end">
          <div>
            <label className="block text-xs uppercase text-muted">Tour Title</label>
            <input
              required
              value={tourTitle}
              onChange={(e) => setTourTitle(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-muted">Panorama / Tour URL</label>
            <input
              required
              value={tourUrl}
              onChange={(e) => setTourUrl(e.target.value)}
              placeholder="/images/residential-sanctuary.jpg"
              className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-10 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
          >
            Add 360&deg; Tour
          </button>
        </form>
        <div className="divide-y divide-line text-xs">
          {tours.map((t) => (
            <div key={t.id} className="py-2.5 flex justify-between">
              <span className="font-medium">{t.title}</span>
              <span className="text-muted">{t.tour_url}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
