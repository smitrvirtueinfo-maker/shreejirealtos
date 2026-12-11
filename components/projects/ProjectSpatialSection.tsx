"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from "lucide-react";
import type {
  Project,
  ProjectThreeDExperience,
  SpatialUnit,
} from "@/types/real-estate";
import type { CameraPresetKey } from "@/components/3d/ProjectSpatialExplorer";
import { getProjectThreeDExperience } from "@/services/api";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";
import { detectWebGLCapability } from "@/components/3d/webglSupport";
import { useSceneActive } from "@/components/3d/useSceneActive";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Eyebrow } from "@/components/shared/Primitives";
import { cn } from "@/lib/utils";

const LazyProjectSpatialExplorer = dynamic(
  () => import("@/components/3d/ProjectSpatialExplorer"),
  { ssr: false }
);

function getStatusBadgeClasses(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("sold")) {
    return "border-white/15 bg-white/10 text-slate-light";
  }
  if (s.includes("reserved")) {
    return "border-ember/50 bg-ember/18 text-ember";
  }
  return "border-emerald-400/50 bg-emerald-500/18 text-emerald-300";
}

function getStatusDotClass(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("sold")) return "bg-zinc-500";
  if (s.includes("reserved")) return "bg-ember";
  return "bg-emerald-400";
}

export function ProjectSpatialSection({ project }: { project: Project }) {
  const { effectsDisabled } = useImmersive();

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const floorPlanDialogRef = useRef<HTMLDialogElement | null>(null);

  const [experience, setExperience] = useState<ProjectThreeDExperience | null>(null);
  const [selectedBuildingIdx, setSelectedBuildingIdx] = useState(0);
  const [slicedFloor, setSlicedFloor] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<SpatialUnit | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>("overview");
  const [presetVersion, setPresetVersion] = useState(0);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isSceneActive = useSceneActive(
    stageWrapRef,
    !effectsDisabled && webglReady && !webglFailed
  );

  useEffect(() => {
    let active = true;
    getProjectThreeDExperience(project.slug).then((exp) => {
      if (active && exp) {
        setExperience(exp);
      }
    });
    return () => {
      active = false;
    };
  }, [project.slug]);

  useEffect(() => {
    if (effectsDisabled) return;
    const cap = detectWebGLCapability();
    const id = window.requestAnimationFrame(() => {
      setWebglReady(cap.supported);
    });
    return () => window.cancelAnimationFrame(id);
  }, [effectsDisabled]);

  const activeBuilding = useMemo(() => {
    if (!experience) return null;
    return experience.buildings[selectedBuildingIdx] ?? experience.buildings[0] ?? null;
  }, [experience, selectedBuildingIdx]);

  const displayedFloors = useMemo(() => {
    if (!activeBuilding) return [];
    if (slicedFloor === null) return activeBuilding.floors;
    return activeBuilding.floors.filter((f) => f.floorNumber === slicedFloor);
  }, [activeBuilding, slicedFloor]);

  const availabilityCounts = useMemo(() => {
    const counts = { available: 0, reserved: 0, sold: 0 };
    if (!activeBuilding) return counts;
    for (const fl of activeBuilding.floors) {
      for (const u of fl.units) {
        const s = u.availabilityStatus.toLowerCase();
        if (s.includes("sold")) counts.sold++;
        else if (s.includes("reserved")) counts.reserved++;
        else counts.available++;
      }
    }
    return counts;
  }, [activeBuilding]);

  const handleOpenUnitFloorPlan = (unit: SpatialUnit) => {
    setSelectedUnit(unit);
    const dlg = floorPlanDialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
  };

  const closeFloorPlanModal = () => {
    floorPlanDialogRef.current?.close();
  };

  const toggleFullscreen = async () => {
    const el = stageWrapRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen unavailable in sandboxed context
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  if (!experience || !activeBuilding) {
    return (
      <div className="h-[460px] animate-pulse rounded-[4px] border border-black/12 bg-obsidian/90 p-8 text-white">
        <div className="text-xs uppercase tracking-[0.22em] text-brand-orange">
          Initializing Spatial Explorer...
        </div>
      </div>
    );
  }

  const matchedFloorPlan =
    project.floorPlans.find((fp) =>
      selectedUnit?.configuration
        ? fp.configuration.toLowerCase().includes(selectedUnit.configuration.split(" ")[0].toLowerCase())
        : false
    ) ??
    experience.floorPlans[0] ??
    project.floorPlans[0];

  const show3DCanvas = !effectsDisabled && webglReady && !webglFailed;

  return (
    <section
      aria-label="Project Spatial Explorer"
      className="editorial-card-dark relative overflow-hidden rounded-[4px] p-6 text-white sm:p-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
      />

      {/* Header & Building Selector */}
      <div className="flex flex-col gap-5 border-b border-white/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow index="02.A" tone="dark" className="mb-3">
            Project Spatial Explorer
          </Eyebrow>
          <h2 className="font-editorial text-3xl font-medium text-white sm:text-4xl">
            Interactive Tower, Floor Slicing &amp;{" "}
            <span className="italic text-brand-orange">Unit Availability</span>
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-light sm:text-sm">
            Slice individual levels, inspect real-time unit status, and click any
            residence or corporate plate to open its floor plan schematic.
          </p>
        </div>

        {/* Building / Wing Tabs */}
        {experience.buildings.length > 1 && (
          <div
            role="tablist"
            aria-label="Select project wing or building"
            className="inline-flex flex-wrap gap-1.5 rounded-[2px] border border-white/15 bg-obsidian p-1"
          >
            {experience.buildings.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={selectedBuildingIdx === idx}
                onClick={() => {
                  setSelectedBuildingIdx(idx);
                  setSlicedFloor(null);
                  setSelectedUnit(null);
                }}
                className={cn(
                  "chip-interactive min-h-9 rounded-[2px] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]",
                  selectedBuildingIdx === idx
                    ? "bg-brand-orange-btn text-white"
                    : "text-slate-light hover:text-white"
                )}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {experience.isDemoPlaceholder && (
        <PlaceholderNotice
          tone="dark"
          className="mt-5"
          title="Demonstration Spatial Model"
          message="Displaying procedural architectural massing and illustrative unit inventory. Live building/floor/unit availability syncs automatically from /api/v1/3d-experience/{slug}."
        />
      )}

      {/* Availability Legend + Floor Slicer Bar */}
      <div className="mt-6 flex flex-col gap-4 border-b border-white/12 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
          <span className="inline-flex items-center gap-2 text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>Available ({availabilityCounts.available})</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ember">
            <span className="h-2.5 w-2.5 rounded-full bg-ember" aria-hidden="true" />
            <span>Reserved ({availabilityCounts.reserved})</span>
          </span>
          <span className="inline-flex items-center gap-2 text-slate-light">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-500" aria-hidden="true" />
            <span>Sold ({availabilityCounts.sold})</span>
          </span>
        </div>

        {/* Floor Slicing Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Floor slicing">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
            <Layers className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>Slice:</span>
          </span>
          <button
            type="button"
            onClick={() => setSlicedFloor(null)}
            aria-pressed={slicedFloor === null}
            className={cn(
              "chip-interactive min-h-8 rounded-[2px] border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
              slicedFloor === null
                ? "border-brand-orange bg-brand-orange-btn text-white"
                : "border-white/18 bg-obsidian text-slate-light hover:text-white"
            )}
          >
            All
          </button>
          {activeBuilding.floors.map((fl) => (
            <button
              key={fl.id}
              type="button"
              onClick={() => setSlicedFloor(fl.floorNumber)}
              aria-pressed={slicedFloor === fl.floorNumber}
              className={cn(
                "chip-interactive tabular-nums min-h-8 rounded-[2px] border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
                slicedFloor === fl.floorNumber
                  ? "border-brand-orange bg-brand-orange-btn text-white"
                  : "border-white/18 bg-obsidian text-slate-light hover:text-white"
              )}
            >
              L{String(fl.floorNumber).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Stage: 3D Interactive Massing + Accessible Unit Matrix */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: 3D Canvas Stage or Photography Fallback */}
        <div
          ref={stageWrapRef}
          className="relative overflow-hidden rounded-[4px] border border-white/14 bg-obsidian lg:col-span-7"
        >
          {show3DCanvas ? (
            <div
              data-cursor="drag"
              className="relative h-[380px] w-full sm:h-[460px] lg:h-[520px]"
            >
              <WebGLErrorBoundary
                fallback={
                  <div className="relative h-full w-full">
                    <Image
                      src={project.heroImage}
                      alt={project.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover opacity-75"
                    />
                  </div>
                }
                onError={() => setWebglFailed(true)}
              >
                <LazyProjectSpatialExplorer
                  experience={experience}
                  selectedBuildingIndex={selectedBuildingIdx}
                  slicedFloor={slicedFloor}
                  selectedUnitId={selectedUnit?.id ?? null}
                  onSelectUnit={handleOpenUnitFloorPlan}
                  cameraPreset={cameraPreset}
                  presetVersion={presetVersion}
                  active={isSceneActive}
                  onContextLost={() => setWebglFailed(true)}
                />
              </WebGLErrorBoundary>

              {/* Camera Presets & Fullscreen HUD */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-[2px] border border-white/15 bg-obsidian/85 p-1 backdrop-blur-md">
                  {(
                    [
                      { id: "overview", label: "Overview" },
                      { id: "courtyard", label: "Courtyard" },
                      { id: "top", label: "Top Plan" },
                      { id: "elevation", label: "Elevation" },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCameraPreset(preset.id);
                        setPresetVersion((v) => v + 1);
                      }}
                      className={cn(
                        "min-h-8 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
                        cameraPreset === preset.id
                          ? "bg-brand-orange-btn text-white"
                          : "text-slate-light hover:text-white"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setSlicedFloor(null);
                      setCameraPreset("overview");
                      setPresetVersion((v) => v + 1);
                    }}
                    aria-label="Reset 3D camera and floor slice"
                    className="inline-flex min-h-8 items-center gap-1 rounded-[2px] px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-ember hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen 3D view" : "Fullscreen 3D view"}
                  className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/18 bg-obsidian/85 text-white backdrop-blur-md hover:border-brand-orange hover:text-brand-orange"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="relative flex h-[340px] flex-col justify-end overflow-hidden p-6 sm:h-[440px]">
              <Image
                src={project.heroImage}
                alt={`${project.name} architectural elevation`}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover opacity-65"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/20" />
              <div className="relative z-10">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                  Architectural Elevation Fallback
                </span>
                <p className="mt-1 font-editorial text-2xl text-white">
                  {activeBuilding.name} &bull; {activeBuilding.totalFloors} Levels
                </p>
                <p className="mt-1 text-xs text-slate-light">
                  Use the interactive unit ledger to inspect availability and open floor plans.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Accessible Keyboard Unit Matrix */}
        <div className="flex flex-col rounded-[4px] border border-white/14 bg-obsidian p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/12 pb-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                {slicedFloor === null
                  ? `All Levels (${activeBuilding.floors.length})`
                  : `Level ${String(slicedFloor).padStart(2, "0")} Floor Plate`}
              </div>
              <div className="mt-0.5 text-xs text-slate-light">
                Select any unit to inspect its floor plan
              </div>
            </div>
            <Building2 className="h-4 w-4 text-ember" aria-hidden="true" />
          </div>

          <div
            data-lenis-prevent
            className="mt-4 max-h-[420px] flex-1 space-y-4 overflow-y-auto pr-1"
          >
            {displayedFloors.map((fl) => (
              <div key={fl.id}>
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-light">
                  <span>{fl.label}</span>
                  <span className="tabular-nums">
                    {fl.totalAreaSqFt.toLocaleString("en-IN")} sq.ft.
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {fl.units.map((unit) => {
                    const isSelected = selectedUnit?.id === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        data-cursor="open"
                        onClick={() => handleOpenUnitFloorPlan(unit)}
                        className={cn(
                          "group flex flex-col justify-between rounded-[2px] border p-3 text-left transition-colors",
                          isSelected
                            ? "border-brand-orange bg-surface-elevated"
                            : "border-white/12 bg-surface-charcoal hover:border-brand-orange/60 hover:bg-surface-elevated"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="tabular-nums text-xs font-semibold text-white">
                            {unit.unitNumber}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                              getStatusBadgeClasses(unit.availabilityStatus)
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                getStatusDotClass(unit.availabilityStatus)
                              )}
                              aria-hidden="true"
                            />
                            {unit.availabilityStatus}
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-slate-light">
                          {unit.configuration}
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] tabular-nums text-white/85">
                          <span>{unit.superBuiltupAreaSqFt.toLocaleString("en-IN")} sq.ft.</span>
                          <span className="inline-flex items-center gap-1 text-brand-orange">
                            Plan <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Click-to-Open Unit Floor Plan Modal */}
      <dialog
        ref={floorPlanDialogRef}
        data-lenis-prevent
        aria-labelledby="spatial-unit-modal-title"
        onClick={(e) => {
          if (e.target === floorPlanDialogRef.current) closeFloorPlanModal();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-xs"
      >
        {selectedUnit && (
          <div className="arch-grid-dark relative max-h-[88dvh] overflow-y-auto p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
            />
            <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                  <span className="text-brand-orange">
                    {activeBuilding.name} &bull; Level{" "}
                    {String(selectedUnit.floorNumber ?? 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5",
                      getStatusBadgeClasses(selectedUnit.availabilityStatus)
                    )}
                  >
                    {selectedUnit.availabilityStatus}
                  </span>
                </div>
                <h3
                  id="spatial-unit-modal-title"
                  className="mt-2 font-editorial text-3xl font-medium text-white"
                >
                  Unit {selectedUnit.unitNumber} &mdash; {selectedUnit.configuration}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeFloorPlanModal}
                aria-label="Close floor plan dialog"
                className="icon-hover icon-hover-tint-dark inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-white/20 bg-surface-charcoal text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Key Dimensions */}
            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-[4px] border border-white/12 bg-surface-charcoal p-4 sm:grid-cols-4">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Super Built-Up
                </dt>
                <dd className="mt-1 tabular-nums text-sm font-semibold text-white">
                  {selectedUnit.superBuiltupAreaSqFt.toLocaleString("en-IN")} sq.ft.
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Carpet Area
                </dt>
                <dd className="mt-1 tabular-nums text-sm font-semibold text-white">
                  {selectedUnit.carpetAreaSqFt.toLocaleString("en-IN")} sq.ft.
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Orientation
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-ember">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedUnit.facing}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Valuation
                </dt>
                <dd className="mt-1 tabular-nums text-sm font-semibold text-brand-orange">
                  {selectedUnit.priceDisplay}
                </dd>
              </div>
            </dl>

            {/* Architectural Floor-Plate Zoning Blueprint */}
            <div className="mt-6 rounded-[4px] border border-white/12 bg-brand-black-soft p-5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ember">
                <span>
                  {matchedFloorPlan?.label ?? "Illustrative Spatial Zoning"}
                </span>
                <span>
                  {experience.isDemoPlaceholder ? "Phase 1 Illustrative Schematic" : "RERA Plan"}
                </span>
              </div>

              <svg
                viewBox="0 0 560 220"
                className="mt-4 w-full rounded-[2px] border border-white/10 bg-obsidian"
                role="img"
                aria-label={`Architectural floor plan layout for ${selectedUnit.unitNumber}`}
              >
                <rect x="16" y="16" width="528" height="188" fill="none" stroke="#d4a276" strokeWidth="1.4" />
                <rect x="28" y="28" width="210" height="112" fill="rgba(241,89,44,0.08)" stroke="#f1592c" strokeWidth="1.2" />
                <text x="133" y="88" fill="#ffffff" fontSize="11" textAnchor="middle" letterSpacing="2">
                  LIVING &amp; DINING
                </text>
                <rect x="28" y="148" width="210" height="44" fill="rgba(212,162,118,0.08)" stroke="#d4a276" strokeWidth="1" strokeDasharray="4 3" />
                <text x="133" y="174" fill="#d4a276" fontSize="10" textAnchor="middle" letterSpacing="2">
                  SKY VERANDA ({selectedUnit.facing.toUpperCase()})
                </text>
                <rect x="248" y="28" width="140" height="82" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <text x="318" y="72" fill="#b4afa8" fontSize="10" textAnchor="middle" letterSpacing="1.5">
                  MASTER SUITE
                </text>
                <rect x="398" y="28" width="134" height="82" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <text x="465" y="72" fill="#b4afa8" fontSize="10" textAnchor="middle" letterSpacing="1.5">
                  SUITE 02
                </text>
                <rect x="248" y="118" width="134" height="74" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <text x="315" y="159" fill="#b4afa8" fontSize="10" textAnchor="middle" letterSpacing="1.5">
                  KITCHEN &amp; UTILITY
                </text>
                <rect x="392" y="118" width="140" height="74" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <text x="462" y="159" fill="#b4afa8" fontSize="10" textAnchor="middle" letterSpacing="1.5">
                  FOYER / SUITE 03
                </text>
              </svg>

              {matchedFloorPlan && (
                <p className="mt-3 text-xs leading-relaxed text-slate-light">
                  <strong className="text-white">Configuration:</strong>{" "}
                  {matchedFloorPlan.configuration} &mdash; {matchedFloorPlan.notes}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <PremiumButton
                href={`#project-inquiry`}
                onClick={closeFloorPlanModal}
                variant="primary-dark"
                size="md"
                sheen
              >
                <span>Request Floor Plan &amp; Dossier for {selectedUnit.unitNumber}</span>
                <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
              </PremiumButton>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
