"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import type { Locality, Property } from "@/types/real-estate";
import {
  AHMEDABAD_CBD_ANCHOR,
  AHMEDABAD_CORRIDOR_GEO,
  SHREEJI_DESK_ANCHOR,
  haversineDistanceKm,
} from "@/lib/ahmedabadGeo";
import { AhmedabadGoogleMap } from "@/components/map/AhmedabadGoogleMap";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { cn } from "@/lib/utils";

function matchesLocality(property: Property, locality: Locality): boolean {
  const propLoc = property.locality.toLowerCase();
  const locName = locality.name.toLowerCase();
  if (propLoc === locName || propLoc.includes(locName) || locName.includes(propLoc)) {
    return true;
  }
  const tokens: Record<string, string[]> = {
    "loc-sbr": ["sindhu", "sbr"],
    "loc-ambli": ["ambli", "bopal"],
    "loc-prahlad": ["prahlad"],
    "loc-thaltej": ["thaltej", "shilaj"],
    "loc-science-city": ["science city"],
    "loc-gift": ["gift", "sg highway"],
  };
  return (tokens[locality.id] ?? []).some((t) => propLoc.includes(t));
}

interface AhmedabadCorridorExplorerProps {
  localities: Locality[];
  properties: Property[];
}

export function AhmedabadCorridorExplorer({
  localities,
  properties,
}: AhmedabadCorridorExplorerProps) {
  const [activeId, setActiveId] = useState<string>(localities[0]?.id ?? "loc-sbr");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const displayId = hoveredId ?? activeId;
  const activeLocality = useMemo(
    () => localities.find((l) => l.id === displayId) ?? localities[0],
    [localities, displayId]
  );

  const activeSpec = AHMEDABAD_CORRIDOR_GEO[displayId];
  const activeDistanceFromCbdKm = useMemo(() => {
    if (!activeSpec) return 0;
    return haversineDistanceKm(AHMEDABAD_CBD_ANCHOR, {
      lat: activeSpec.lat,
      lon: activeSpec.lon,
    });
  }, [activeSpec]);

  const activeDistanceFromDeskKm = useMemo(() => {
    if (!activeSpec) return 0;
    return haversineDistanceKm(SHREEJI_DESK_ANCHOR, {
      lat: activeSpec.lat,
      lon: activeSpec.lon,
    });
  }, [activeSpec]);

  const featuredForCorridor = useMemo(() => {
    if (!activeLocality) return [];
    const matched = properties.filter((p) => matchesLocality(p, activeLocality));
    return matched.length > 0 ? matched.slice(0, 2) : [];
  }, [properties, activeLocality]);

  return (
    <div className="space-y-8">
      {/* Real Google Map + Live Corridor Dossier Split Stage */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Real Interactive Google Map */}
        <div className="lg:col-span-7">
          <div
            data-lenis-prevent
            className="relative h-[430px] w-full overflow-hidden rounded-[4px] border border-black/15 bg-canvas sm:h-[510px] lg:h-[560px]"
          >
            <AhmedabadGoogleMap
              localities={localities}
              activeLocalityId={activeId}
              hoveredLocalityId={hoveredId}
              onSelectLocality={(id) => {
                setActiveId(id);
                setHoveredId(null);
              }}
            />
          </div>
        </div>

        {/* Right: Active Corridor Profile, Real Distances & Listings */}
        {activeLocality && (
          <div className="flex flex-col justify-between rounded-[4px] border border-black/12 bg-white p-6 shadow-[0_14px_36px_-22px_rgba(10,10,10,0.14)] sm:p-8 lg:col-span-5">
            <div>
              <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-[2px] border border-black/10 bg-obsidian">
                <Image
                  src={activeLocality.image}
                  alt={`${activeLocality.name} corridor`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/22 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {activeLocality.corridor}
                  </span>
                  <span className="tabular-nums font-editorial text-2xl font-medium leading-none text-white/85">
                    {activeSpec?.code ?? "01"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-editorial text-2xl font-medium tracking-tight text-brand-black sm:text-3xl">
                  {activeLocality.name}
                </h3>
                {activeSpec && (
                  <span className="tabular-nums font-mono text-[10px] text-slate">
                    {activeSpec.coordLabel}
                  </span>
                )}
              </div>

              {/* Geodesic Distance Metrics */}
              {activeSpec && (
                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-[2px] border border-black/10 bg-canvas/70 p-3">
                  <div>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate">
                      From Riverfront CBD
                    </span>
                    <span className="tabular-nums mt-0.5 block text-sm font-semibold text-brand-black">
                      {activeDistanceFromCbdKm.toFixed(1)} km aerial
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate">
                      From South Bopal Desk
                    </span>
                    <span className="tabular-nums mt-0.5 block text-sm font-semibold text-brand-orange-ink">
                      {activeDistanceFromDeskKm.toFixed(1)} km aerial
                    </span>
                  </div>
                </div>
              )}

              <p className="mt-4 text-sm leading-relaxed text-slate">
                {activeLocality.profile}
              </p>

              {/* Featured Listings in Selected Corridor */}
              <div className="mt-5 border-t border-black/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate">
                    Corridor Portfolio Matches
                  </span>
                  <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    {featuredForCorridor.length > 0
                      ? `${featuredForCorridor.length} Curated`
                      : "Advisory Desk"}
                  </span>
                </div>

                {featuredForCorridor.length > 0 ? (
                  <ul className="mt-3 space-y-2.5">
                    {featuredForCorridor.map((prop) => (
                      <li key={prop.id}>
                        <Link
                          href={`/properties/${prop.slug}`}
                          transitionTypes={["nav-forward"]}
                          data-cursor="open"
                          className="group flex items-center justify-between gap-3 rounded-[2px] border border-black/10 bg-canvas/55 px-3.5 py-2.5 transition-colors hover:border-brand-orange/45 hover:bg-canvas"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-brand-black group-hover:text-brand-orange-ink">
                              {prop.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate">
                              {prop.bhk} &bull; {prop.areaDisplay}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-right">
                            <span className="text-[11px] font-medium text-brand-black">
                              {prop.priceDisplay}
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-brand-orange-ink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-[2px] border border-black/10 bg-canvas/50 px-3.5 py-3 text-xs leading-relaxed text-slate">
                    Private mandates in {activeLocality.name} are coordinated directly by our
                    South Bopal advisory desk.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5">
              <PremiumButton
                href={`/properties?locality=${encodeURIComponent(activeLocality.name)}`}
                variant="primary"
                size="sm"
              >
                <span>Browse {activeSpec?.shortLabel ?? "Corridor"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </PremiumButton>
              <Link
                href={`/contact?interest=${encodeURIComponent(`Acquisition — ${activeLocality.name}`)}`}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink hover:text-brand-black"
              >
                Request Briefing
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Accessible Corridor Index Selector Strip */}
      <div
        role="region"
        aria-label="Ahmedabad Corridor Directory"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
      >
        {localities.map((loc, idx) => {
          const isSelected = loc.id === activeId;
          const spec = AHMEDABAD_CORRIDOR_GEO[loc.id];
          const relDistKm =
            spec && activeSpec && loc.id !== displayId
              ? haversineDistanceKm(
                  { lat: activeSpec.lat, lon: activeSpec.lon },
                  { lat: spec.lat, lon: spec.lon }
                )
              : null;

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => {
                setActiveId(loc.id);
                setHoveredId(null);
              }}
              onMouseEnter={() => setHoveredId(loc.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(loc.id)}
              onBlur={() => setHoveredId(null)}
              data-cursor="view"
              className={cn(
                "flex flex-col justify-between rounded-[4px] border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
                isSelected
                  ? "border-brand-orange bg-obsidian text-white shadow-[0_14px_30px_-14px_rgba(10,10,10,0.45)]"
                  : "border-black/12 bg-white text-brand-black hover:border-black/30 hover:bg-canvas"
              )}
            >
              <div>
                <span
                  className={cn(
                    "tabular-nums text-[10px] font-semibold uppercase tracking-[0.22em]",
                    isSelected ? "text-brand-orange" : "text-brand-orange-ink"
                  )}
                >
                  {String(idx + 1).padStart(2, "0")} &bull; {loc.corridor}
                </span>
                <span className="mt-2 block font-editorial text-lg font-medium leading-snug">
                  {loc.name}
                </span>
              </div>

              <span
                className={cn(
                  "tabular-nums mt-3 block border-t pt-2 text-[10px] font-medium",
                  isSelected
                    ? "border-white/15 text-ember"
                    : "border-black/8 text-slate"
                )}
              >
                {relDistKm !== null && activeSpec
                  ? `${relDistKm.toFixed(1)} km from ${activeSpec.shortLabel}`
                  : spec
                  ? `${haversineDistanceKm(AHMEDABAD_CBD_ANCHOR, {
                      lat: spec.lat,
                      lon: spec.lon,
                    }).toFixed(1)} km from CBD`
                  : loc.corridor}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
