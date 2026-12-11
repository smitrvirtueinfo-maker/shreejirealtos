"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Compass,
  ExternalLink,
  Layers,
  MapPin,
  Maximize2,
  Satellite,
} from "lucide-react";
import type { Locality } from "@/types/real-estate";
import {
  AHMEDABAD_CBD_ANCHOR,
  AHMEDABAD_CORRIDOR_GEO,
  AHMEDABAD_OVERVIEW_CENTER,
  SHREEJI_DESK_ANCHOR,
  haversineDistanceKm,
  type CorridorGeoSpec,
} from "@/lib/ahmedabadGeo";
import { cn } from "@/lib/utils";

type MapDisplayStyle = "roadmap" | "hybrid";

interface GmLatLng {
  lat(): number;
  lng(): number;
}

interface GmLatLngBounds {
  extend(point: { lat: number; lng: number }): void;
}

interface GmMapInstance {
  setMapTypeId(typeId: string): void;
  setCenter(center: { lat: number; lng: number }): void;
  setZoom(zoom: number): void;
  panTo(center: { lat: number; lng: number }): void;
  fitBounds(bounds: GmLatLngBounds, padding?: number): void;
}

interface GmPolygonInstance {
  setMap(map: GmMapInstance | null): void;
  setOptions(options: {
    fillOpacity?: number;
    strokeWeight?: number;
    strokeColor?: string;
    fillColor?: string;
    zIndex?: number;
  }): void;
  addListener(event: string, handler: () => void): void;
}

interface GmMarkerInstance {
  setMap(map: GmMapInstance | null): void;
  setZIndex(zIndex: number): void;
  getPosition(): GmLatLng | null;
  addListener(event: string, handler: () => void): void;
}

interface GmInfoWindowInstance {
  setContent(html: string): void;
  open(options: { anchor: GmMarkerInstance; map: GmMapInstance }): void;
}

interface GoogleMapsGlobal {
  maps?: {
    Map: new (
      el: HTMLElement,
      opts: {
        center: { lat: number; lng: number };
        zoom: number;
        mapTypeId: string;
        mapId?: string;
        mapTypeControl?: boolean;
        streetViewControl?: boolean;
        fullscreenControl?: boolean;
        zoomControl?: boolean;
      }
    ) => GmMapInstance;
    Polygon: new (opts: {
      paths: Array<{ lat: number; lng: number }>;
      strokeColor: string;
      strokeOpacity: number;
      strokeWeight: number;
      fillColor: string;
      fillOpacity: number;
      zIndex: number;
      map: GmMapInstance;
    }) => GmPolygonInstance;
    Marker: new (opts: {
      position: { lat: number; lng: number };
      map: GmMapInstance;
      title: string;
      label?: { text: string; color: string; fontWeight: string; fontSize: string };
      zIndex?: number;
    }) => GmMarkerInstance;
    InfoWindow: new () => GmInfoWindowInstance;
    LatLngBounds: new () => GmLatLngBounds;
    event: {
      clearInstanceListeners(instance: object): void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleMapsGlobal;
    gm_authFailure?: () => void;
  }
}

let googleMapsScriptPromise: Promise<void> | null = null;

function loadGoogleMapsSdk(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.google?.maps) return Promise.resolve();
  if (googleMapsScriptPromise) return googleMapsScriptPromise;

  googleMapsScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-shreeji-google-maps="true"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Load error")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.shreejiGoogleMaps = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps script failed to load"));
    document.head.appendChild(script);
  });

  return googleMapsScriptPromise;
}

interface AhmedabadGoogleMapProps {
  localities: Locality[];
  activeLocalityId: string;
  hoveredLocalityId: string | null;
  onSelectLocality: (id: string) => void;
}

export function AhmedabadGoogleMap({
  localities,
  activeLocalityId,
  hoveredLocalityId,
  onSelectLocality,
}: AhmedabadGoogleMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID?.trim() || undefined;

  const [mapStyle, setMapStyle] = useState<MapDisplayStyle>("roadmap");
  const [showAllOverview, setShowAllOverview] = useState(false);
  const [sdkStatus, setSdkStatus] = useState<"idle" | "ready" | "fallback">(
    apiKey ? "idle" : "fallback"
  );

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<GmMapInstance | null>(null);
  const polygonsRef = useRef<Record<string, GmPolygonInstance>>({});
  const markersRef = useRef<Record<string, GmMarkerInstance>>({});
  const infoWindowRef = useRef<GmInfoWindowInstance | null>(null);
  const onSelectRef = useRef(onSelectLocality);

  useEffect(() => {
    onSelectRef.current = onSelectLocality;
  }, [onSelectLocality]);

  const focusedId = hoveredLocalityId ?? activeLocalityId;
  const activeSpec: CorridorGeoSpec =
    AHMEDABAD_CORRIDOR_GEO[activeLocalityId] ?? AHMEDABAD_CORRIDOR_GEO["loc-sbr"];

  // Mode 1: Initialize full Google Maps JS SDK when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured
  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return;

    let cancelled = false;
    window.gm_authFailure = () => {
      if (!cancelled) setSdkStatus("fallback");
    };

    loadGoogleMapsSdk(apiKey)
      .then(() => {
        if (cancelled || !mapContainerRef.current || !window.google?.maps) return;
        const gmaps = window.google.maps;

        const map = new gmaps.Map(mapContainerRef.current, {
          center: { lat: AHMEDABAD_OVERVIEW_CENTER.lat, lng: AHMEDABAD_OVERVIEW_CENTER.lon },
          zoom: 12,
          mapTypeId: mapStyle,
          mapId,
          mapTypeControl: false,
          streetViewControl: true,
          fullscreenControl: false,
          zoomControl: true,
        });
        mapInstanceRef.current = map;

        const infoWindow = new gmaps.InfoWindow();
        infoWindowRef.current = infoWindow;

        const bounds = new gmaps.LatLngBounds();

        // Highlight all 6 required Ahmedabad corridors simultaneously with shaded Polygons + Markers
        localities.forEach((loc) => {
          const spec = AHMEDABAD_CORRIDOR_GEO[loc.id];
          if (!spec) return;

          const path = spec.boundary.map((pt) => {
            const c = { lat: pt.lat, lng: pt.lon };
            bounds.extend(c);
            return c;
          });

          const polygon = new gmaps.Polygon({
            paths: path,
            strokeColor: "#F1592C",
            strokeOpacity: 0.9,
            strokeWeight: 2,
            fillColor: "#F1592C",
            fillOpacity: loc.id === activeLocalityId ? 0.28 : 0.12,
            zIndex: loc.id === activeLocalityId ? 10 : 4,
            map,
          });
          polygon.addListener("click", () => {
            onSelectRef.current(spec.id);
          });
          polygonsRef.current[spec.id] = polygon;

          const cbdKm = haversineDistanceKm(AHMEDABAD_CBD_ANCHOR, {
            lat: spec.lat,
            lon: spec.lon,
          });

          const marker = new gmaps.Marker({
            position: { lat: spec.lat, lng: spec.lon },
            map,
            title: `${spec.code} · ${loc.name}`,
            label: {
              text: spec.code,
              color: "#FFFFFF",
              fontWeight: "700",
              fontSize: "11px",
            },
            zIndex: loc.id === activeLocalityId ? 30 : 10,
          });

          marker.addListener("click", () => {
            onSelectRef.current(spec.id);
            infoWindow.setContent(
              `<div style="font-family:sans-serif;padding:4px 6px;color:#0A0A0A;">
                <div style="font-size:10px;font-weight:700;letter-spacing:0.12em;color:#C93B12;text-transform:uppercase;">Corridor ${spec.code}</div>
                <div style="font-size:14px;font-weight:700;margin-top:2px;">${loc.name}</div>
                <div style="font-size:11px;color:#5C5852;margin-top:3px;">${spec.coordLabel} &bull; ${cbdKm.toFixed(1)} km from Riverfront CBD</div>
              </div>`
            );
            infoWindow.open({ anchor: marker, map });
          });

          markersRef.current[spec.id] = marker;
        });

        // Add Shreeji South Bopal Advisory Desk Marker
        new gmaps.Marker({
          position: { lat: SHREEJI_DESK_ANCHOR.lat, lng: SHREEJI_DESK_ANCHOR.lon },
          map,
          title: "Shreeji Realtors — South Bopal Desk",
          label: {
            text: "HQ",
            color: "#FFFFFF",
            fontWeight: "700",
            fontSize: "10px",
          },
          zIndex: 8,
        });

        map.fitBounds(bounds, 48);
        setSdkStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setSdkStatus("fallback");
      });

    const polygonsSnapshot = polygonsRef.current;
    const markersSnapshot = markersRef.current;

    return () => {
      cancelled = true;
      Object.values(polygonsSnapshot).forEach((p) => p.setMap(null));
      Object.values(markersSnapshot).forEach((m) => m.setMap(null));
      mapInstanceRef.current = null;
    };
    // Initialize SDK map once cleanly when apiKey/localities mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // Synchronize SDK map type, active polygon highlighting & pan/zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || sdkStatus !== "ready") return;
    map.setMapTypeId(mapStyle);
  }, [mapStyle, sdkStatus]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (!map || !gmaps || sdkStatus !== "ready") return;

    Object.entries(polygonsRef.current).forEach(([id, poly]) => {
      const isSelected = id === activeLocalityId;
      const isHovered = id === hoveredLocalityId;
      poly.setOptions({
        fillOpacity: isSelected ? 0.34 : isHovered ? 0.24 : 0.12,
        strokeWeight: isSelected ? 3 : isHovered ? 2.5 : 1.5,
        strokeColor: isSelected ? "#F1592C" : isHovered ? "#D4A276" : "#C93B12",
        zIndex: isSelected ? 20 : isHovered ? 15 : 5,
      });
    });

    Object.entries(markersRef.current).forEach(([id, marker]) => {
      marker.setZIndex(id === activeLocalityId ? 40 : id === hoveredLocalityId ? 30 : 10);
    });
  }, [activeLocalityId, hoveredLocalityId, sdkStatus]);

  // Pan SDK camera when clicking Overview vs Specific Corridor
  const handleSelectWithCamera = (id: string) => {
    setShowAllOverview(false);
    onSelectLocality(id);
    const map = mapInstanceRef.current;
    const spec = AHMEDABAD_CORRIDOR_GEO[id];
    if (map && spec && sdkStatus === "ready") {
      map.panTo({ lat: spec.lat, lng: spec.lon });
      map.setZoom(spec.zoom);
    }
  };

  const handleOverviewBounds = () => {
    setShowAllOverview(true);
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (map && gmaps && sdkStatus === "ready") {
      const bounds = new gmaps.LatLngBounds();
      Object.values(AHMEDABAD_CORRIDOR_GEO).forEach((s) =>
        s.boundary.forEach((pt) => bounds.extend({ lat: pt.lat, lng: pt.lon }))
      );
      map.fitBounds(bounds, 48);
    }
  };

  // Mode 2 (Keyless Live Google Maps Embed URL when no JS API key is configured yet)
  const embedSrc = useMemo(() => {
    const tParam = mapStyle === "hybrid" ? "h" : "m";
    if (showAllOverview) {
      return `https://maps.google.com/maps?q=Ahmedabad,+Gujarat&ll=${AHMEDABAD_OVERVIEW_CENTER.lat},${AHMEDABAD_OVERVIEW_CENTER.lon}&z=11&t=${tParam}&ie=UTF8&output=embed`;
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      activeSpec.googleQuery
    )}&ll=${activeSpec.lat},${activeSpec.lon}&z=${activeSpec.zoom}&t=${tParam}&ie=UTF8&iwloc=&output=embed`;
  }, [activeSpec, mapStyle, showAllOverview]);

  const externalDirectionsUrl = useMemo(() => {
    const stops = localities
      .map((l) => AHMEDABAD_CORRIDOR_GEO[l.id]?.googleQuery)
      .filter(Boolean)
      .map((q) => encodeURIComponent(String(q)));
    return `https://www.google.com/maps/dir/${stops.join("/")}`;
  }, [localities]);

  const activeExternalPlaceUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${activeSpec.googleQuery} (@${activeSpec.lat},${activeSpec.lon})`
  )}`;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-canvas">
      {/* Top Overlay Toolbar over Google Map */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
        <div className="inline-flex items-center gap-2 rounded-[2px] border border-black/15 bg-obsidian/92 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white shadow-md backdrop-blur-md">
          <Compass className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
          <span>
            {showAllOverview
              ? "Google Maps · All 6 Ahmedabad Corridors"
              : `Google Maps · ${activeSpec.code} ${activeSpec.shortLabel}`}
          </span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleOverviewBounds}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] shadow-md backdrop-blur-md transition-colors",
              showAllOverview
                ? "border-brand-orange bg-brand-orange-btn text-white"
                : "border-white/25 bg-obsidian/90 text-white hover:border-brand-orange hover:text-brand-orange"
            )}
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>All 6 Areas</span>
          </button>

          <button
            type="button"
            onClick={() => setMapStyle((s) => (s === "roadmap" ? "hybrid" : "roadmap"))}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-obsidian/90 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-md backdrop-blur-md transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            {mapStyle === "roadmap" ? (
              <>
                <Satellite className="h-3 w-3 text-ember" aria-hidden="true" />
                <span>Satellite</span>
              </>
            ) : (
              <>
                <Layers className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                <span>Street Map</span>
              </>
            )}
          </button>

          <a
            href={showAllOverview ? externalDirectionsUrl : activeExternalPlaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open area in full Google Maps"
            className="inline-flex items-center gap-1 rounded-[2px] border border-white/25 bg-obsidian/90 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-md backdrop-blur-md transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            <span className="hidden sm:inline">Open Maps</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Mode 1: Google Maps JavaScript API Canvas (renders when API key configured) */}
      {apiKey && sdkStatus !== "fallback" && (
        <div
          ref={mapContainerRef}
          aria-label="Google Maps Ahmedabad Corridors Canvas"
          className="h-full w-full"
        />
      )}

      {/* Mode 2: Real Interactive Keyless Google Map Embed */}
      {(!apiKey || sdkStatus === "fallback") && (
        <iframe
          key={`${activeSpec.id}-${mapStyle}-${showAllOverview ? "all" : "focus"}`}
          title={`Google Map of ${
            showAllOverview ? "Ahmedabad Served Corridors" : activeSpec.googleQuery
          }`}
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full w-full border-0"
        />
      )}

      {/* Bottom Interactive Corridor Highlight Strip Overlays Bottom-Left of Frame */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center gap-1.5 sm:inset-x-4 sm:bottom-4">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-[3px] border border-white/20 bg-obsidian/90 p-1.5 shadow-lg backdrop-blur-md">
          <span className="hidden items-center gap-1 px-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-ember md:inline-flex">
            <MapPin className="h-3 w-3 text-brand-orange" aria-hidden="true" />
            Areas
          </span>
          {localities.map((loc) => {
            const spec = AHMEDABAD_CORRIDOR_GEO[loc.id];
            if (!spec) return null;
            const isSelected = !showAllOverview && loc.id === activeLocalityId;
            const isHovered = loc.id === hoveredLocalityId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectWithCamera(loc.id)}
                className={cn(
                  "rounded-[2px] border px-2 py-1 text-[10px] font-semibold transition-colors",
                  isSelected
                    ? "border-brand-orange bg-brand-orange-btn text-white"
                    : isHovered || focusedId === loc.id
                    ? "border-ember/70 bg-white/15 text-white"
                    : "border-white/15 bg-transparent text-white/80 hover:border-white/40 hover:text-white"
                )}
              >
                <span className="tabular-nums mr-1 text-ember">{spec.code}</span>
                <span>{spec.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
