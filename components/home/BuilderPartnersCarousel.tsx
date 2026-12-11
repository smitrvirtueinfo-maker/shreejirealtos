"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Building2, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { PartnerPlaceholder } from "@/types/real-estate";
import { cn } from "@/lib/utils";

interface BuilderPartnersCarouselProps {
  partners: PartnerPlaceholder[];
}

export function BuilderPartnersCarousel({
  partners,
}: BuilderPartnersCarouselProps) {
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const isAutoPaused =
    Boolean(shouldReduceMotion) || isHovered || isFocused || manualPause;

  const scrollToSlide = useCallback(
    (index: number, announce = false) => {
      const track = trackRef.current;
      const target = slideRefs.current[index];
      if (!track || !target) return;

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextLeft = Math.min(maxScroll, Math.max(0, target.offsetLeft));

      track.scrollTo({
        left: nextLeft,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });

      setActiveIndex(index);
      if (announce) {
        setAnnouncement(
          `Partner ${index + 1} of ${partners.length}: ${partners[index]?.name ?? ""}`
        );
      }
    },
    [partners, shouldReduceMotion]
  );

  const handleNext = useCallback(
    (announce = true) => {
      const track = trackRef.current;
      if (!track || partners.length === 0) return;

      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 16;
      const nextIdx = atEnd ? 0 : (activeIndex + 1) % partners.length;
      scrollToSlide(nextIdx, announce);
    },
    [activeIndex, partners.length, scrollToSlide]
  );

  const handlePrev = useCallback(
    (announce = true) => {
      if (partners.length === 0) return;
      const prevIdx = (activeIndex - 1 + partners.length) % partners.length;
      scrollToSlide(prevIdx, announce);
    },
    [activeIndex, partners.length, scrollToSlide]
  );

  useEffect(() => {
    if (isAutoPaused || partners.length <= 1) return;
    const timer = window.setInterval(() => {
      handleNext(false);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isAutoPaused, partners.length, handleNext]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;

    const syncActiveFromScroll = () => {
      rafId = 0;
      const currentLeft = track.scrollLeft;
      let closestIdx = 0;
      let minDist = Infinity;

      slideRefs.current.forEach((slide, idx) => {
        if (!slide) return;
        const dist = Math.abs(slide.offsetLeft - currentLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActiveFromScroll);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Builder Partners"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      className="relative"
    >
      {/* Top Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-3 text-xs font-medium text-slate">
          <button
            type="button"
            onClick={() => setManualPause((p) => !p)}
            aria-label={isAutoPaused ? "Play partner showcase" : "Pause partner showcase"}
            className="chip-interactive inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-black/15 bg-surface px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-black hover:text-brand-orange-ink"
          >
            {isAutoPaused ? (
              <>
                <Play className="h-3 w-3 text-brand-orange-ink" aria-hidden="true" />
                <span>{isHovered ? "Paused on Hover" : "Paused"}</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-brand-orange-ink" aria-hidden="true" />
                <span>Auto-Scrolling</span>
              </>
            )}
          </button>
          <span className="hidden tabular-nums text-[11px] uppercase tracking-[0.2em] text-slate sm:inline">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(partners.length).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handlePrev(true)}
            aria-label="Previous builder partner"
            className="icon-hover icon-hover-fill inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-[2px] border border-black/15 bg-surface text-brand-black"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleNext(true)}
            aria-label="Next builder partner"
            className="icon-hover icon-hover-fill inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-[2px] border border-black/15 bg-surface text-brand-black"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Snap Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Builder partner cards"
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pt-2 pb-5 -mt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {partners.map((partner, idx) => (
          <div
            key={partner.id}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${partners.length}`}
            className="w-[84%] shrink-0 snap-start sm:w-[47%] lg:w-[31.8%]"
          >
            <article className="editorial-card hover-lift group flex h-full flex-col justify-between rounded-[4px] p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-4">
                  <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange-ink">
                    Partner Slot {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="hover-icon-box flex h-9 w-9 items-center justify-center rounded-[2px] border border-black/15 bg-canvas text-slate grayscale transition-[filter,border-color,background-color,color] duration-300 group-hover:text-brand-orange-ink group-hover:grayscale-0">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="hover-title mt-5 font-editorial text-2xl font-medium text-brand-black">
                  {partner.name}
                </h3>
                <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
                  {partner.category}
                </p>
              </div>
              <p className="mt-5 border-t border-black/10 pt-4 text-xs leading-relaxed text-slate">
                {partner.note}
              </p>
            </article>
          </div>
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Slide Markers */}
      <nav aria-label="Choose builder partner slide" className="mt-3 flex justify-center gap-2">
        {partners.map((partner, idx) => {
          const isCurrent = activeIndex === idx;
          return (
            <button
              key={partner.id}
              type="button"
              onClick={() => scrollToSlide(idx, true)}
              aria-current={isCurrent ? "true" : undefined}
              aria-label={`Go to ${partner.name}`}
              className="group relative inline-flex min-h-11 min-w-11 items-center justify-center p-1 sm:min-h-8 sm:min-w-8"
            >
              <span
                className={cn(
                  "block h-[3px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isCurrent
                    ? "w-8 bg-brand-orange-btn"
                    : "w-3 bg-black/20 group-hover:bg-brand-orange-ink/75 group-focus-visible:bg-brand-orange-ink"
                )}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
