"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import type { Property } from "@/types/real-estate";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { fetchPropertiesPaginated } from "@/services/api";
import { cn } from "@/lib/utils";

interface FeaturedPropertiesSectionProps {
  initialProperties: Property[];
}

export function FeaturedPropertiesSection({
  initialProperties,
}: FeaturedPropertiesSectionProps) {
  const { effectsDisabled } = useImmersive();
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [isLive, setIsLive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragStateRef = useRef({
    pointerDown: false,
    startX: 0,
    startScrollLeft: 0,
    hasMoved: false,
  });

  useEffect(() => {
    let active = true;
    fetchPropertiesPaginated({ sort: "featured", perPage: 6 })
      .then((res) => {
        if (!active || res.data.length === 0) return;
        setProperties(res.data);
        setIsLive(true);
      })
      .catch(() => {
        // Keep initial showcase properties if API is offline
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const syncMetrics = () => {
      rafId = 0;
      const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      setScrollProgress(ratio);

      let closest = 0;
      let minDist = Infinity;
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(el.offsetLeft - track.scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      setActiveIndex(closest);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncMetrics);
    };

    syncMetrics();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncMetrics, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncMetrics);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [properties.length]);

  const scrollToCard = (idx: number) => {
    const track = trackRef.current;
    const card = cardRefs.current[idx];
    if (!track || !card) return;
    track.scrollTo({
      left: card.offsetLeft,
      behavior: effectsDisabled ? "auto" : "smooth",
    });
    setActiveIndex(idx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (effectsDisabled || e.pointerType !== "mouse") return;
    // Do not hijack drags starting directly on buttons or links
    if ((e.target as HTMLElement | null)?.closest("a, button")) return;
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      pointerDown: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      hasMoved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    const track = trackRef.current;
    if (!ds.pointerDown || !track) return;

    const dx = e.clientX - ds.startX;
    if (Math.abs(dx) > 6) {
      ds.hasMoved = true;
    }
    track.scrollLeft = ds.startScrollLeft - dx * 1.15;
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.pointerDown) return;
    dragStateRef.current.pointerDown = false;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.hasMoved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.hasMoved = false;
    }
  };

  return (
    <>
      <PlaceholderNotice
        className="mt-8"
        title={isLive ? "Live Inventory" : "Advisory Notice"}
        message={
          isLive
            ? "Showing live published Ahmedabad properties managed through the Shreeji Realtors Admin workflow."
            : "Listings below are showcase demonstrations. Verified Ahmedabad inventory syncs through the Admin approval workflow."
        }
      />

      {/* Horizontal Showcase Controls & Progress */}
      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate">
          <MoveHorizontal className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
          <span>Drag or Scroll Showcase</span>
          <span className="tabular-nums text-brand-black">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(properties.length).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToCard(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous featured property"
            className="icon-hover icon-hover-fill inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-black/16 bg-surface text-brand-black disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() =>
              scrollToCard(Math.min(properties.length - 1, activeIndex + 1))
            }
            disabled={activeIndex >= properties.length - 1}
            aria-label="Next featured property"
            className="icon-hover icon-hover-fill inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-black/16 bg-surface text-brand-black disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Drag & Snap Gallery */}
      <div
        ref={trackRef}
        data-cursor="drag"
        role="region"
        aria-label="Featured properties horizontal gallery"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClickCapture={handleClickCapture}
        className={cn(
          "mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          !effectsDisabled && "touch-pan-y select-none",
          isDragging ? "cursor-grabbing" : "lg:cursor-grab"
        )}
      >
        {properties.map((property, idx) => (
          <div
            key={property.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className={cn(
              "shrink-0 snap-start",
              idx === 0
                ? "w-[90vw] max-w-[820px] sm:w-[82vw] lg:w-[760px]"
                : "w-[86vw] max-w-[520px] sm:w-[72vw] md:w-[480px]"
            )}
          >
            <PropertyCard
              property={property}
              variant={idx === 0 ? "editorial-hero" : "standard"}
              indexLabel={String(idx + 1).padStart(2, "0")}
              enableTilt
              enableDistortion
              className="h-full"
            />
          </div>
        ))}
      </div>

      {/* Architectural Horizontal Track Rail */}
      <div className="mt-2 flex items-center gap-4">
        <div className="h-[2px] flex-1 overflow-hidden bg-black/10">
          <div
            className="h-full origin-left bg-brand-orange-ink transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${Math.max(0.14, scrollProgress)})`,
            }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          {properties.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`Jump to ${p.title}`}
              aria-current={activeIndex === idx ? "true" : undefined}
              className="inline-flex min-h-8 min-w-8 items-center justify-center p-1"
            >
              <span
                className={cn(
                  "block h-[3px] transition-all duration-300",
                  activeIndex === idx
                    ? "w-7 bg-brand-orange-ink"
                    : "w-2.5 bg-black/20 hover:bg-brand-orange-ink/65"
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
