"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, X } from "lucide-react";
import type { Project } from "@/types/real-estate";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";

const Project360World = dynamic(
  () => import("@/components/3d/Project360World").then((m) => m.Project360World),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] items-center justify-center rounded-2xl bg-brand-black text-xs uppercase tracking-widest text-brand-orange">
        Loading 360° 3D Project Experience...
      </div>
    ),
  }
);

const ZONE_BY_INDEX = ["overview", "living", "gardens", "amenities"];

export function ProjectGalleryWith3D({ project }: { project: Project }) {
  const [openZone, setOpenZone] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenZone(null);
    };
    if (openZone) {
      document.addEventListener("keydown", onKey);
    }
    return () => document.removeEventListener("keydown", onKey);
  }, [openZone]);

  return (
    <div>
      <h2 className="font-editorial text-3xl font-medium text-brand-black">
        Architectural Gallery
      </h2>
      <p className="mt-1.5 text-xs text-slate">
        Click <strong>3D View</strong> on any project photo to explore the
        entire project in an interactive 360&deg; 3D experience—including
        gardens, rooms, interiors, and amenities.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {project.gallery.map((img, i) => {
          const targetZone = ZONE_BY_INDEX[i] ?? "overview";
          return (
            <div
              key={`${img}-${i}`}
              className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-black/10 bg-canvas-alt"
            >
              <Image
                src={img}
                alt={`${project.name} gallery ${i + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setOpenZone(targetZone)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-brand-orange/80 bg-black/90 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-orange backdrop-blur-xs transition-colors hover:bg-brand-orange-btn hover:text-white"
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D View</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive 360° 3D Modal */}
      {openZone && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} 360° 3D View`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-xs"
        >
          <div className="relative max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl shadow-2xl">
            <button
              type="button"
              onClick={() => setOpenZone(null)}
              aria-label="Close 3D View"
              className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-brand-black text-white hover:border-brand-orange hover:text-brand-orange"
            >
              <X className="h-4 w-4" />
            </button>
            <WebGLErrorBoundary
              fallbackImage={project.heroImage}
              title={project.name}
            >
              <Project360World project={project} initialZoneId={openZone} />
            </WebGLErrorBoundary>
          </div>
        </div>
      )}
    </div>
  );
}
