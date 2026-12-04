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
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);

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
        setAnnouncement(`Partner ${index + 1} of ${partners.length}: ${partners[index]?.name ?? ""}`);
      }
    },
    [partners, shouldReduceMotion]
  );

  const handleNext = useCallback(
    (announce = true) => {
      const track = trackRef.current;
      if (!track || partners.length === 0) return;

      // If near the end of scrollable track, loop cleanly back to 0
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

  // Auto-scroll every 3s; pauses immediately on hover, focus, or reduced-motion
  useEffect(() => {
    if (isAutoPaused || partners.length <= 1) return;
    const timer = window.setInterval(() => {
      handleNext(false);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isAutoPaused, partners.length, handleNext]);

  // Sync active marker on manual scroll/swipe (rAF throttled)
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
      {/* Top Toolbar: Auto-Scroll Status + Previous / Next Controls (DOM order before track) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-slate">
          <button
            type="button"
            onClick={() => setManualPause((p) => !p)}
            aria-pressed={manualPause}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-black transition-colors hover:border-brand-orange"
          >
            {isAutoPaused ? (
              <>
                <Play className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                <span>{isHovered ? "Paused on Hover" : "Paused"}</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                <span>Auto-Scrolling</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            ref={prevBtnRef}
            type="button"
            onClick={() => handlePrev(true)}
            aria-label="Previous builder partner"
            className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-black/15 bg-white text-brand-black transition-colors hover:border-brand-orange hover:bg-brand-orange-btn hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            onClick={() => handleNext(true)}
            aria-label="Next builder partner"
            className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-black/15 bg-white text-brand-black transition-colors hover:border-brand-orange hover:bg-brand-orange-btn hover:text-white"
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
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
            <article className="editorial-card group flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/70">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    Partner Slot {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-orange/35 bg-brand-orange/10 text-brand-orange-ink">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="mt-4 font-editorial text-2xl font-medium text-brand-black transition-colors group-hover:text-brand-orange-ink">
                  {partner.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate">
                  {partner.category}
                </p>
              </div>
              <p className="mt-4 border-t border-black/10 pt-3.5 text-xs leading-relaxed text-slate">
                {partner.note}
              </p>
            </article>
          </div>
        ))}
      </div>

      {/* Polite Status Announcement for Screen Readers */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Slide Marker Controls (WCAG 1.4.1 & 2.5.8 Compliant) */}
      <nav aria-label="Choose builder partner slide" className="mt-5 flex justify-center gap-2">
        {partners.map((partner, idx) => {
          const isCurrent = activeIndex === idx;
          return (
            <button
              key={partner.id}
              type="button"
              onClick={() => scrollToSlide(idx, true)}
              aria-current={isCurrent ? "true" : undefined}
              aria-label={`Go to ${partner.name}`}
              className="group inline-flex min-h-7 min-w-7 items-center justify-center p-1"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all",
                  isCurrent
                    ? "w-7 border border-brand-black/25 bg-brand-orange-btn"
                    : "w-2 bg-black/20 group-hover:bg-black/45"
                )}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
