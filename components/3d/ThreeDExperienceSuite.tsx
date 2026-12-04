"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Eye, Globe, Building, Layers, X, CheckCircle2 } from "lucide-react";
import { API_BASE } from "@/services/api";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";
import type { Building3D, Floor3D, Unit3D } from "@/components/3d/BuildingViewer";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { cn } from "@/lib/utils";

const BuildingViewer = dynamic(
  () => import("@/components/3d/BuildingViewer").then((m) => m.BuildingViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] items-center justify-center rounded-2xl border border-black/15 bg-brand-black text-xs uppercase tracking-widest text-brand-orange">
        Initializing 3D Building Engine...
      </div>
    ),
  }
);

const ApartmentViewer = dynamic(
  () => import("@/components/3d/ApartmentViewer").then((m) => m.ApartmentViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] items-center justify-center rounded-2xl border border-black/15 bg-brand-black text-xs uppercase tracking-widest text-brand-orange">
        Initializing Apartment Viewer...
      </div>
    ),
  }
);

const PanoramaViewer = dynamic(
  () => import("@/components/3d/PanoramaViewer").then((m) => m.PanoramaViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] items-center justify-center rounded-2xl border border-black/15 bg-brand-black text-xs uppercase tracking-widest text-brand-orange">
        Initializing 360° Virtual Tour...
      </div>
    ),
  }
);

interface Project3DData {
  id: number;
  slug: string;
  name: string;
  project_type: string;
  locality?: string;
  hero_image: string;
  gallery: string[];
  buildings: Building3D[];
  floor_plans: { id: number; label: string; area_sqft: number; configuration: string; notes?: string }[];
  three_d_assets: { id: number; title: string; file_url: string; is_demo_model: boolean }[];
}

const DEMO_FALLBACK_PROJECT: Project3DData = {
  id: 1,
  slug: "aurelia-courtyard-residences-ambli",
  name: "The Aurelia Courtyard (Demo Model)",
  project_type: "Residential",
  locality: "Ambli–Bopal Road",
  hero_image: "/images/hero-architecture.jpg",
  gallery: ["/images/hero-architecture.jpg", "/images/residential-sanctuary.jpg"],
  buildings: [
    {
      id: 1,
      name: "Tower Aurelia North",
      code: "TOWER-A",
      total_floors: 3,
      status: "Active",
      floors: [
        {
          id: 1,
          floor_number: 1,
          label: "Level 1",
          units: [
            {
              id: 101,
              unit_number: "TOWER-A-101",
              configuration: "4 BHK Sky Villa",
              super_builtup_area_sqft: 4850,
              price: 54000000,
              currency: "INR",
              facing: "East",
              availability_status: "reserved",
            },
          ],
        },
        {
          id: 2,
          floor_number: 2,
          label: "Level 2",
          units: [
            {
              id: 102,
              unit_number: "TOWER-A-201",
              configuration: "4 BHK Sky Villa",
              super_builtup_area_sqft: 4850,
              price: 54000000,
              currency: "INR",
              facing: "East",
              availability_status: "available",
            },
          ],
        },
      ],
    },
  ],
  floor_plans: [
    {
      id: 1,
      label: "Wing A — 4 BHK Sky Villa",
      area_sqft: 4850,
      configuration: "4 Suites, Double-Height Living, Private Lift Lobby",
      notes: "Demonstration architectural layout.",
    },
  ],
  three_d_assets: [],
};

const TABS = [
  { id: "building", label: "3D Building & Units", icon: Box },
  { id: "apartment", label: "Apartment Viewer", icon: Eye },
  { id: "panorama", label: "360° Virtual Tour", icon: Globe },
] as const;

export function ThreeDExperienceSuite({ initialSlug }: { initialSlug?: string }) {
  const slug = initialSlug || "aurelia-courtyard-residences-ambli";
  const [project, setProject] = useState<Project3DData>(DEMO_FALLBACK_PROJECT);
  const [activeTab, setActiveTab] = useState<"building" | "apartment" | "panorama">("building");
  const [selectedBuildingId, setSelectedBuildingId] = useState<number | null>(null);
  const [selectedFloorId, setSelectedFloorId] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<{
    unit: Unit3D;
    floor: Floor3D;
    building: Building3D;
  } | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/3d-experience/${slug}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) {
          setProject(json.data);
          if (json.data.buildings?.[0]) {
            setSelectedBuildingId(json.data.buildings[0].id);
          }
        }
      })
      .catch(() => {
        // Keep demo fallback when backend is offline
      });
  }, [slug]);

  const activeBuilding =
    project.buildings.find((b) => b.id === selectedBuildingId) ??
    project.buildings[0] ??
    null;

  const primaryAsset = project.three_d_assets?.[0];

  return (
    <div className="space-y-8">
      {/* Mode Switcher */}
      <div className="editorial-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors",
                  activeTab === t.id
                    ? "bg-brand-orange-btn text-white"
                    : "border border-black/15 bg-canvas text-brand-black hover:border-brand-orange"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="text-xs font-medium text-slate">
          {project.name} &bull; {project.locality ?? "Ahmedabad"}
        </div>
      </div>

      {/* Building + Floor + Unit Explorer */}
      {activeTab === "building" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <WebGLErrorBoundary fallbackImage={project.hero_image} title={project.name}>
              <BuildingViewer
                projectName={project.name}
                buildings={project.buildings}
                selectedBuildingId={selectedBuildingId}
                selectedFloorId={selectedFloorId}
                selectedUnitId={selectedUnit?.unit.id ?? null}
                glbUrl={primaryAsset?.file_url}
                isDemoModel={primaryAsset ? primaryAsset.is_demo_model : true}
                onSelectFloor={(fId) => setSelectedFloorId(fId)}
                onSelectUnit={(unit, floor, building) =>
                  setSelectedUnit({ unit, floor, building })
                }
              />
            </WebGLErrorBoundary>
          </div>

          {/* Right Explorer Panel: Building -> Floor -> Unit Details */}
          <aside className="editorial-card space-y-5 rounded-2xl p-5 text-brand-black lg:col-span-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-orange-ink">
                <Building className="h-4 w-4" />
                <span>1. Select Building</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.buildings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBuildingId(b.id);
                      setSelectedFloorId(null);
                      setSelectedUnit(null);
                    }}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                      activeBuilding?.id === b.id
                        ? "border-brand-black bg-brand-black text-white"
                        : "border-black/20 bg-canvas text-brand-black hover:border-brand-orange"
                    )}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {activeBuilding && (
              <div className="border-t border-black/10 pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-orange-ink">
                  <Layers className="h-4 w-4" />
                  <span>2. Select Floor &amp; Unit</span>
                </div>
                <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                  {activeBuilding.floors.map((floor) => (
                    <div
                      key={floor.id}
                      className={cn(
                        "rounded-xl border p-3 transition-colors",
                        selectedFloorId === floor.id
                          ? "border-brand-orange bg-canvas"
                          : "border-black/10 bg-canvas/50"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedFloorId(floor.id)}
                        className="flex w-full items-center justify-between text-left text-xs font-semibold text-brand-black"
                      >
                        <span>{floor.label}</span>
                        <span className="text-brand-orange-ink">{floor.units.length} units</span>
                      </button>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {floor.units.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setSelectedFloorId(floor.id);
                              setSelectedUnit({ unit: u, floor, building: activeBuilding });
                            }}
                            className={cn(
                              "rounded-md border px-2 py-1 text-[11px]",
                              selectedUnit?.unit.id === u.id
                                ? "border-brand-black bg-brand-black font-semibold text-white"
                                : u.availability_status === "available"
                                ? "border-brand-orange bg-white text-brand-orange-ink"
                                : "border-black/15 bg-white text-slate"
                            )}
                          >
                            {u.unit_number}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unit Explorer Card */}
            {selectedUnit ? (
              <div className="space-y-3 border-t border-black/12 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-brand-orange-ink">
                    Unit Explorer
                  </span>
                  <span className="rounded-full bg-brand-orange/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-brand-orange-ink">
                    {selectedUnit.unit.availability_status}
                  </span>
                </div>
                <h3 className="font-editorial text-2xl text-brand-black">
                  {selectedUnit.unit.unit_number}
                </h3>
                <dl className="grid grid-cols-2 gap-2 text-xs text-slate">
                  <div>
                    <dt>Floor</dt>
                    <dd className="font-medium text-brand-black">{selectedUnit.floor.label}</dd>
                  </div>
                  <div>
                    <dt>Configuration</dt>
                    <dd className="font-medium text-brand-black">{selectedUnit.unit.configuration}</dd>
                  </div>
                  <div>
                    <dt>Area</dt>
                    <dd className="font-medium text-brand-black">
                      {Number(selectedUnit.unit.super_builtup_area_sqft).toLocaleString()} sq.ft.
                    </dd>
                  </div>
                  <div>
                    <dt>Price (INR)</dt>
                    <dd className="font-semibold text-brand-orange-ink">
                      &#8377;{(Number(selectedUnit.unit.price) / 10000000).toFixed(2)} Cr
                    </dd>
                  </div>
                </dl>

                {project.floor_plans?.[0] && (
                  <div className="rounded-xl border border-black/10 bg-canvas p-2.5 text-[11px] text-slate">
                    <div className="font-semibold text-brand-black">
                      Floor Plan: {project.floor_plans[0].label}
                    </div>
                    <div>{project.floor_plans[0].configuration}</div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange-btn py-3 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-brand-black"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Inquire About {selectedUnit.unit.unit_number}</span>
                </button>
              </div>
            ) : (
              <div className="border-t border-black/10 pt-4 text-xs text-slate">
                Select any floor or unit in the 3D model or list above to inspect
                area, INR pricing, floor plan, and availability.
              </div>
            )}
          </aside>
        </div>
      )}

      {activeTab === "apartment" && (
        <WebGLErrorBoundary fallbackImage="/images/residential-sanctuary.jpg" title="Apartment Viewer">
          <ApartmentViewer />
        </WebGLErrorBoundary>
      )}

      {activeTab === "panorama" && (
        <WebGLErrorBoundary fallbackImage="/images/ahmedabad-courtyard.jpg" title="360° Virtual Tour">
          <PanoramaViewer />
        </WebGLErrorBoundary>
      )}

      {/* Gallery & Floor Plan Fallback Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        {(project.gallery.length > 0 ? project.gallery : [project.hero_image]).slice(0, 3).map((img, i) => (
          <div key={`${img}-${i}`} className="relative aspect-[16/10] overflow-hidden rounded-xl border border-black/10">
            <Image src={img} alt={`${project.name} view ${i + 1}`} fill className="object-cover" />
          </div>
        ))}
      </div>

      {/* Unit Inquiry Modal */}
      {inquiryOpen && selectedUnit && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white text-brand-black shadow-2xl">
            <button
              type="button"
              onClick={() => setInquiryOpen(false)}
              aria-label="Close inquiry modal"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-canvas text-brand-black hover:border-brand-orange"
            >
              <X className="h-4 w-4" />
            </button>
            <InquiryForm
              defaultInterest="Residential Acquisition"
              showVisitDate
              title={`Inquire: ${selectedUnit.unit.unit_number}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
