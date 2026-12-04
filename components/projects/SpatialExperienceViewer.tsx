"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Eye, Sun, Layers, RotateCw, ArrowUpRight } from "lucide-react";
import { MOCK_PROJECTS } from "@/data/mockData";
import { cn } from "@/lib/utils";

const VIEW_MODES = [
  { id: "exterior", label: "Exterior Elevation", icon: Sun },
  { id: "interior", label: "Interior Sanctuary", icon: Eye },
  { id: "courtyard", label: "Courtyard & Light", icon: Layers },
] as const;

export function SpatialExperienceViewer() {
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"exterior" | "interior" | "courtyard">("exterior");
  const [orbitAngle, setOrbitAngle] = useState(0);

  const project = MOCK_PROJECTS[selectedProjectIdx] ?? MOCK_PROJECTS[0];
  const activeImage =
    viewMode === "interior"
      ? "/images/residential-sanctuary.jpg"
      : viewMode === "courtyard"
      ? "/images/ahmedabad-courtyard.jpg"
      : project.heroImage;

  return (
    <div className="space-y-8">
      {/* Project Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-gold/25 bg-charcoal-soft p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {MOCK_PROJECTS.map((proj, idx) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelectedProjectIdx(idx)}
              className={cn(
                "px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                selectedProjectIdx === idx
                  ? "bg-gold text-charcoal"
                  : "border border-ivory/20 text-ivory hover:border-gold"
              )}
            >
              {proj.name.replace(" (Demo Project)", "")}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold">
          <Box className="h-4 w-4" aria-hidden="true" />
          <span>Interactive 3D Stage (Phase 1 Preview)</span>
        </div>
      </div>

      {/* Main Spatial Viewport */}
      <div className="relative overflow-hidden border border-gold/25 bg-charcoal">
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <Image
            src={activeImage}
            alt={`${project.name} ${viewMode} spatial view`}
            fill
            priority
            sizes="100vw"
            style={{
              transform: `scale(1.06) translateX(${(orbitAngle - 180) * 0.04}px)`,
            }}
            className="object-cover transition-transform duration-300 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-charcoal/30" />

          {/* HUD Overlay */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">
                {project.locality}
              </span>
              <h2 className="mt-1 font-editorial text-3xl font-medium text-ivory sm:text-4xl">
                {project.name}
              </h2>
              <p className="mt-1 text-sm text-ivory/75">{project.tagline}</p>
            </div>

            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-2 bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal hover:bg-ivory transition-colors self-start sm:self-auto"
            >
              <span>Project Dossier</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Camera & Mode Controls */}
        <div className="flex flex-col gap-5 border-t border-ivory/10 bg-charcoal-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {VIEW_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  className={cn(
                    "inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors",
                    viewMode === mode.id
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-ivory/15 text-ivory/80 hover:border-gold/50"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <RotateCw className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <label htmlFor="orbit-slider" className="text-xs uppercase tracking-wider text-white/75">
              Pan Perspective ({orbitAngle}&deg;)
            </label>
            <input
              id="orbit-slider"
              type="range"
              min={0}
              max={360}
              value={orbitAngle}
              onChange={(e) => setOrbitAngle(Number(e.target.value))}
              className="w-32 accent-brand-orange"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
