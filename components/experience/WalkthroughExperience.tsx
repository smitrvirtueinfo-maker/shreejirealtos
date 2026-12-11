"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Compass,
  Eye,
  Layers,
  MapPin,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  X,
} from "lucide-react";
import type {
  Project,
  ProjectThreeDExperience,
  VirtualTourHotspot,
} from "@/types/real-estate";
import type { WalkthroughLightingMode } from "@/components/3d/ApartmentWalkthroughScene";
import { getProjects, getProjectThreeDExperience } from "@/services/api";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { useSceneActive } from "@/components/3d/useSceneActive";
import { detectWebGLCapability } from "@/components/3d/webglSupport";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";
import { ProjectSpatialSection } from "@/components/projects/ProjectSpatialSection";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { cn } from "@/lib/utils";

const LazyApartmentWalkthroughScene = dynamic(
  () => import("@/components/3d/ApartmentWalkthroughScene"),
  { ssr: false }
);

const LazyPanoramaSphereScene = dynamic(
  () => import("@/components/3d/PanoramaSphereScene"),
  { ssr: false }
);

type ExperienceTab = "walkthrough" | "panorama" | "spatial";

interface WalkthroughExperienceProps {
  initialProjects: Project[];
  initialExperience: ProjectThreeDExperience;
}

export function WalkthroughExperience({
  initialProjects,
  initialExperience,
}: WalkthroughExperienceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { effectsDisabled } = useImmersive();

  const queryProjectSlug = searchParams.get("project") ?? initialExperience.slug;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const visitDialogRef = useRef<HTMLDialogElement | null>(null);

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [selectedSlug, setSelectedSlug] = useState<string>(queryProjectSlug);
  const [experience, setExperience] = useState<ProjectThreeDExperience>(initialExperience);
  const [loadingProject, setLoadingProject] = useState(false);

  const [activeTab, setActiveTab] = useState<ExperienceTab>("walkthrough");
  const [lightingMode, setLightingMode] = useState<WalkthroughLightingMode>("day");
  const [activeHotspotId, setActiveHotspotId] = useState<string>(
    initialExperience.virtualTours[0]?.hotspots[0]?.id ?? "hs-foyer"
  );
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [cameraCommandVersion, setCameraCommandVersion] = useState(0);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroSupported, setGyroSupported] = useState(false);

  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Sync URL ?project= updates
  useEffect(() => {
    if (queryProjectSlug && queryProjectSlug !== selectedSlug) {
      const id = window.requestAnimationFrame(() => setSelectedSlug(queryProjectSlug));
      return () => window.cancelAnimationFrame(id);
    }
  }, [queryProjectSlug, selectedSlug]);

  // Hydrate live projects list + WebGL + DeviceOrientation capability
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const cap = detectWebGLCapability();
      setWebglReady(cap.supported);
      const isTouchCapable =
        typeof window !== "undefined" &&
        "DeviceOrientationEvent" in window &&
        window.matchMedia("(pointer: coarse)").matches;
      setGyroSupported(isTouchCapable);
    });

    let active = true;
    getProjects()
      .then((list) => {
        if (active && list.length > 0) setProjects(list);
      })
      .catch(() => {});

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  // Load 3D experience whenever selected project slug changes
  useEffect(() => {
    let active = true;
    const raf = window.requestAnimationFrame(() => setLoadingProject(true));

    getProjectThreeDExperience(selectedSlug)
      .then((data) => {
        if (!active || !data) return;
        setExperience(data);
        const firstSpot = data.virtualTours[0]?.hotspots[0];
        if (firstSpot) setActiveHotspotId(firstSpot.id);
        setActiveSceneIndex(0);
        setCameraCommandVersion((v) => v + 1);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProject(false);
      });

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, [selectedSlug]);

  const activeProject = useMemo(
    () => projects.find((p) => p.slug === selectedSlug) ?? projects[0],
    [projects, selectedSlug]
  );

  const primaryTour = experience.virtualTours[0];
  const hotspots = useMemo(() => primaryTour?.hotspots ?? [], [primaryTour]);
  const scenes = useMemo(() => primaryTour?.scenes ?? [], [primaryTour]);

  const activeHotspot: VirtualTourHotspot | undefined = useMemo(
    () => hotspots.find((h) => h.id === activeHotspotId) ?? hotspots[0],
    [hotspots, activeHotspotId]
  );

  const activeScene = scenes[activeSceneIndex] ?? scenes[0];

  const show3D = !effectsDisabled && webglReady && !webglFailed;
  const stageActive = useSceneActive(
    stageRef,
    show3D && (activeTab === "walkthrough" || activeTab === "panorama")
  );

  const handleSelectProject = (slug: string) => {
    setSelectedSlug(slug);
    router.replace(`/3d-experience?project=${encodeURIComponent(slug)}`, { scroll: false });
  };

  const handleSelectHotspot = (hotspot: VirtualTourHotspot) => {
    setActiveHotspotId(hotspot.id);
    setCameraCommandVersion((v) => v + 1);
  };

  const handleNextHotspot = () => {
    if (hotspots.length === 0) return;
    const idx = hotspots.findIndex((h) => h.id === activeHotspotId);
    const next = hotspots[(idx + 1) % hotspots.length];
    if (next) handleSelectHotspot(next);
  };

  const toggleGyroscope = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (DevOrient && typeof DevOrient.requestPermission === "function") {
      try {
        const res = await DevOrient.requestPermission();
        if (res === "granted") setGyroEnabled(true);
      } catch {
        setGyroEnabled(false);
      }
    } else {
      setGyroEnabled(true);
    }
  };

  const openVisitDialog = () => {
    const dlg = visitDialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
      setDialogOpen(true);
    }
  };

  const closeVisitDialog = () => {
    const dlg = visitDialogRef.current;
    if (dlg?.open) dlg.close();
    setDialogOpen(false);
  };

  const fallbackPhotoUrl =
    activeTab === "panorama"
      ? activeScene?.panoramaUrl || experience.heroImage
      : experience.heroImage;

  return (
    <div className="space-y-8">
      {experience.isDemoPlaceholder && (
        <PlaceholderNotice
          tone="dark"
          title="Architectural Walkthrough Demonstration"
          message={`Showing procedural architectural residence simulation & demo space metrics for ${experience.name}. Live Equirectangular 360° photography & builder BIM models load dynamically once verified assets are published.`}
        />
      )}

      {/* Project Selector & Viewing Mode Bar */}
      <div className="flex flex-col gap-4 rounded-[4px] border border-white/12 bg-brand-black-soft p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-light">
            Project Focus
          </span>
          {projects.map((p) => {
            const isSelected = p.slug === selectedSlug;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProject(p.slug)}
                className={cn(
                  "rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-brand-orange bg-brand-orange-btn text-white"
                    : "border-white/15 bg-obsidian text-white/80 hover:border-white/40 hover:text-white"
                )}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          aria-label="3D Studio Modes"
          className="inline-flex flex-wrap gap-1.5 rounded-[2px] border border-white/15 bg-obsidian p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "walkthrough"}
            onClick={() => setActiveTab("walkthrough")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
              activeTab === "walkthrough"
                ? "bg-brand-orange-btn text-white"
                : "text-slate-light hover:text-white"
            )}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Apartment Walkthrough</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "panorama"}
            onClick={() => setActiveTab("panorama")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
              activeTab === "panorama"
                ? "bg-brand-orange-btn text-white"
                : "text-slate-light hover:text-white"
            )}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>360° Panorama</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "spatial"}
            onClick={() => setActiveTab("spatial")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
              activeTab === "spatial"
                ? "bg-brand-orange-btn text-white"
                : "text-slate-light hover:text-white"
            )}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Spatial Building</span>
          </button>
        </div>
      </div>

      {/* Mode 1 & Mode 2: Interactive Walkthrough OR 360° Panorama */}
      {(activeTab === "walkthrough" || activeTab === "panorama") && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Primary 3D Viewport Stage */}
          <div className="lg:col-span-8">
            <div
              ref={stageRef}
              data-cursor={activeTab === "panorama" ? "360" : "drag"}
              className="relative h-[430px] w-full overflow-hidden rounded-[4px] border border-white/15 bg-obsidian sm:h-[520px] lg:h-[580px]"
            >
              {loadingProject && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-obsidian/55 backdrop-blur-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                    Syncing Spatial Model...
                  </span>
                </div>
              )}

              {show3D ? (
                <WebGLErrorBoundary
                  fallback={
                    <div className="relative h-full w-full">
                      <Image
                        src={fallbackPhotoUrl}
                        alt={experience.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover"
                      />
                    </div>
                  }
                  onError={() => setWebglFailed(true)}
                >
                  {activeTab === "walkthrough" ? (
                    <LazyApartmentWalkthroughScene
                      hotspots={hotspots}
                      activeHotspotId={activeHotspot?.id ?? ""}
                      onSelectHotspot={handleSelectHotspot}
                      lightingMode={lightingMode}
                      cameraCommandVersion={cameraCommandVersion}
                      active={stageActive}
                      onContextLost={() => setWebglFailed(true)}
                    />
                  ) : (
                    <LazyPanoramaSphereScene
                      panoramaUrl={activeScene?.panoramaUrl}
                      useExternalTexture={
                        primaryTour?.provider !== "procedural" && !experience.isDemoPlaceholder
                      }
                      lightingMode={lightingMode}
                      sceneIndex={activeSceneIndex}
                      gyroEnabled={gyroEnabled}
                      active={stageActive}
                      onContextLost={() => setWebglFailed(true)}
                    />
                  )}
                </WebGLErrorBoundary>
              ) : (
                <div className="relative h-full w-full">
                  <Image
                    src={fallbackPhotoUrl}
                    alt={`${experience.name} preview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/30 to-transparent" />
                  <div className="absolute bottom-20 left-5 right-5 max-w-md text-xs text-slate-light">
                    Photography view active ({effectsDisabled ? "Reduced motion enabled" : "WebGL unavailable"}). Switch between rooms and book a physical site visit anytime.
                  </div>
                </div>
              )}

              {/* Top Overlay Controls: Lighting Mode + Gyroscope + Reset */}
              <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-[2px] border border-white/20 bg-obsidian/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                  <Building2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                  <span>
                    {activeTab === "panorama"
                      ? `360° Panorama · ${activeScene?.label ?? "Pavilion"}`
                      : `Walkthrough · ${activeHotspot?.room ?? "Interior Study"}`}
                  </span>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                  {/* Day / Night Lighting Toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      setLightingMode((m) => (m === "day" ? "night" : "day"))
                    }
                    aria-label={`Switch to ${lightingMode === "day" ? "Night" : "Daylight"} ambiance`}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-obsidian/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md transition-colors hover:border-brand-orange hover:text-brand-orange"
                  >
                    {lightingMode === "day" ? (
                      <>
                        <Moon className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
                        <span>Night Ambiance</span>
                      </>
                    ) : (
                      <>
                        <Sun className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                        <span>Daylight Mode</span>
                      </>
                    )}
                  </button>

                  {activeTab === "panorama" && gyroSupported && show3D && (
                    <button
                      type="button"
                      onClick={toggleGyroscope}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md transition-colors",
                        gyroEnabled
                          ? "border-brand-orange bg-brand-orange-btn text-white"
                          : "border-white/25 bg-obsidian/85 text-white hover:border-white/50"
                      )}
                    >
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{gyroEnabled ? "Gyro On" : "Gyro Look"}</span>
                    </button>
                  )}

                  {activeTab === "walkthrough" && show3D && (
                    <button
                      type="button"
                      onClick={() => setCameraCommandVersion((v) => v + 1)}
                      aria-label="Recenter camera on active room"
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-obsidian/85 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md hover:border-white/50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Refocus</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Anchored Bottom Conversion Bar INSIDE Experience */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="hidden rounded-[2px] border border-white/15 bg-obsidian/85 px-3 py-2 text-[11px] text-slate-light backdrop-blur-md sm:block">
                  {activeTab === "panorama"
                    ? "Drag inside viewport to look around 360°"
                    : "Drag to orbit • Click hotspots to transition rooms"}
                </div>

                <PremiumButton
                  type="button"
                  onClick={openVisitDialog}
                  variant="primary-dark"
                  size="sm"
                  sheen
                  className="pointer-events-auto shadow-[0_14px_34px_-10px_rgba(241,89,44,0.65)]"
                >
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  <span>Book a Site Visit</span>
                </PremiumButton>
              </div>
            </div>
          </div>

          {/* Right Dossier & Room/Scene Controller */}
          <div className="flex flex-col justify-between rounded-[4px] border border-white/12 bg-brand-black-soft p-6 sm:p-7 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {experience.locality}
                </span>
                <span>{experience.projectType}</span>
              </div>

              <h2 className="mt-3 font-editorial text-2xl font-medium tracking-tight text-white sm:text-3xl">
                {experience.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-light">
                {experience.tagline}
              </p>

              {activeTab === "walkthrough" ? (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-light">
                      Residence Hotspots
                    </span>
                    <button
                      type="button"
                      onClick={handleNextHotspot}
                      className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange hover:text-white"
                    >
                      Next Room &rarr;
                    </button>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {hotspots.map((spot, idx) => {
                      const isSelected = spot.id === activeHotspot?.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => handleSelectHotspot(spot)}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-[2px] border px-3.5 py-2.5 text-left transition-colors",
                            isSelected
                              ? "border-brand-orange bg-obsidian text-white"
                              : "border-white/12 bg-obsidian/55 text-white/80 hover:border-white/30"
                          )}
                        >
                          <div className="min-w-0">
                            <span className="tabular-nums mr-2 text-[10px] font-semibold text-brand-orange">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="text-xs font-medium">{spot.label}</span>
                          </div>
                          {spot.dimensions && (
                            <span className="shrink-0 text-[10px] text-slate-light">
                              {spot.dimensions}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {activeHotspot && (
                    <div className="mt-5 rounded-[2px] border border-white/12 bg-obsidian/70 p-4">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ember">
                        {activeHotspot.room}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-light">
                        {activeHotspot.description}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-light">
                    360° Panorama Stations
                  </span>

                  <div className="mt-3 space-y-2">
                    {scenes.map((scene, idx) => {
                      const isSelected = idx === activeSceneIndex;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => setActiveSceneIndex(idx)}
                          className={cn(
                            "w-full rounded-[2px] border px-3.5 py-3 text-left transition-colors",
                            isSelected
                              ? "border-brand-orange bg-obsidian text-white"
                              : "border-white/12 bg-obsidian/55 text-white/80 hover:border-white/30"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium">{scene.label}</span>
                            <span className="tabular-nums text-[10px] text-brand-orange">
                              360° · {String(idx + 1).padStart(2, "0")}
                            </span>
                          </div>
                          {scene.description && (
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-light">
                              {scene.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              <PremiumButton
                type="button"
                onClick={openVisitDialog}
                variant="primary-dark"
                size="md"
                sheen
                className="w-full"
              >
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <span>Schedule On-Site Walkthrough</span>
              </PremiumButton>

              <Link
                href={`/projects/${experience.slug}`}
                className="flex items-center justify-between rounded-[2px] border border-white/15 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 transition-colors hover:border-brand-orange hover:text-brand-orange"
              >
                <span>Open Full Project Dossier</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Spatial Massing & Floor Slicing */}
      {activeTab === "spatial" && activeProject && (
        <div className="rounded-[4px] border border-white/12 bg-brand-black-soft p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                Building Massing &amp; Floor Slicing
              </span>
              <h2 className="mt-1 font-editorial text-2xl font-medium text-white sm:text-3xl">
                {activeProject.name} — Structural Inventory
              </h2>
            </div>
            <PremiumButton
              type="button"
              onClick={openVisitDialog}
              variant="ghost-orange"
              size="sm"
            >
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              <span>Book Site Visit</span>
            </PremiumButton>
          </div>
          <ProjectSpatialSection project={activeProject} />
        </div>
      )}

      {/* Anchored Site Visit Dialog */}
      <dialog
        ref={visitDialogRef}
        data-lenis-prevent
        aria-label="Schedule Private Site Visit"
        onCancel={() => setDialogOpen(false)}
        onClick={(e) => {
          if (e.target === visitDialogRef.current) closeVisitDialog();
        }}
        className="m-auto w-[92vw] max-w-2xl rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-[0_28px_80px_-12px_rgba(0,0,0,0.85)] backdrop:bg-obsidian/80 backdrop:backdrop-blur-md"
      >
        <div className="relative">
          <button
            type="button"
            onClick={closeVisitDialog}
            aria-label="Close site visit booking modal"
            className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/20 bg-obsidian text-white/80 transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {dialogOpen && (
            <SiteVisitForm
              projectId={experience.id}
              contextLabel={`${experience.name} — ${
                activeTab === "panorama"
                  ? activeScene?.label ?? "360° Panorama"
                  : activeHotspot?.room ?? "Residence Walkthrough"
              }`}
              tone="dark"
            />
          )}
        </div>
      </dialog>
    </div>
  );
}
