"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Upload, Trash2, FileText, Box, ImageIcon } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface MediaRecord {
  id: number;
  media_type: string;
  url: string;
  title?: string;
  mime_type?: string;
  size_bytes?: number;
  mediable_type: string;
  mediable_id: number;
}

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaRecord[]>([]);
  const [filterType, setFilterType] = useState("all");
  const [query, setQuery] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState("image");
  const [mediableId, setMediableId] = useState("1");
  const [uploading, setUploading] = useState(false);

  const loadMedia = useCallback(() => {
    const params = new URLSearchParams();
    if (filterType !== "all") params.set("media_type", filterType);
    if (query.trim()) params.set("q", query.trim());

    adminFetch<{ media: MediaRecord[] }>(`/admin/media?${params.toString()}`)
      .then((r) => setMedia(r.media))
      .catch(() => {});
  }, [filterType, query]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mediable_type", "property");
      fd.append("mediable_id", mediableId);
      fd.append("media_type", mediaType);
      fd.append("title", file.name);

      await adminFetch("/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      setFile(null);
      loadMedia();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await adminFetch(`/admin/media/${id}`, { method: "DELETE" });
    loadMedia();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          S3 / Storage Manager
        </span>
        <h1 className="font-editorial text-3xl font-medium">Media Library</h1>
      </div>

      <form
        onSubmit={handleUpload}
        className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end"
      >
        <div>
          <label className="block text-xs uppercase text-muted">File (Image, PDF, MP4, GLB)</label>
          <input
            type="file"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-xs"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Asset Type</label>
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="pdf_brochure">PDF Brochure</option>
            <option value="floor_plan">Floor Plan</option>
            <option value="model_3d">GLB/GLTF 3D Model</option>
            <option value="panorama">Panorama</option>
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Property ID</label>
          <input
            type="number"
            min={1}
            value={mediableId}
            onChange={(e) => setMediableId(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex h-10 items-center justify-center gap-2 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload Asset"}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search media title..."
          className="h-10 flex-1 min-w-[200px] border border-line bg-surface px-3 text-sm"
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="h-10 border border-line bg-surface px-3 text-sm"
        >
          <option value="all">All Media Types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="pdf_brochure">PDF Brochures</option>
          <option value="floor_plan">Floor Plans</option>
          <option value="panorama">Panoramas</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {media.map((m) => (
          <div key={m.id} className="flex flex-col justify-between border border-line bg-surface p-4">
            <div className="flex h-28 items-center justify-center bg-canvas text-gold">
              {m.media_type === "pdf_brochure" ? (
                <FileText className="h-10 w-10" />
              ) : m.media_type === "model_3d" ? (
                <Box className="h-10 w-10" />
              ) : (
                <ImageIcon className="h-10 w-10" />
              )}
            </div>
            <div className="mt-3">
              <div className="truncate text-xs font-semibold">{m.title ?? m.url}</div>
              <div className="mt-1 text-[11px] uppercase text-muted">
                {m.media_type} &bull; {m.size_bytes ? `${Math.round(m.size_bytes / 1024)} KB` : "External"}
              </div>
              <div className="mt-1 text-[11px] text-muted">
                Linked #{m.mediable_id}
              </div>
            </div>
            <div className="mt-3 flex justify-end border-t border-line pt-2">
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
