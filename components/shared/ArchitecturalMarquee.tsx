"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { cn } from "@/lib/utils";

export interface MarqueeItem {
  id: string;
  label: string;
  meta?: string;
}

export function ArchitecturalMarquee({
  items,
  label = "Ahmedabad Corridors & Advisory Highlights",
  tone = "dark",
  className,
}: {
  items: MarqueeItem[];
  label?: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const { effectsDisabled, scrollVelocityRef } = useImmersive();
  const [paused, setPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const isInViewRef = useRef(true);
  const smoothedBoostRef = useRef(0);
  const pausedRef = useRef(false);

  const isDark = tone === "dark";
  const effectivePaused = paused || hoverPaused;

  useEffect(() => {
    pausedRef.current = effectivePaused;
  }, [effectivePaused]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || effectsDisabled) return;

    const measure = () => {
      halfWidthRef.current = track.scrollWidth / 2;
    };
    measure();

    const resizeObs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    resizeObs?.observe(track);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isInViewRef.current = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(root);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (
        !pausedRef.current &&
        isInViewRef.current &&
        !document.hidden &&
        halfWidthRef.current > 0
      ) {
        const rawVel = scrollVelocityRef.current ?? 0;
        const clampedVel = Math.max(-45, Math.min(45, rawVel));
        // Smoothly inject scroll velocity into marquee momentum
        smoothedBoostRef.current += (clampedVel * 4.5 - smoothedBoostRef.current) * 0.12;

        const baseSpeed = -34;
        const speed = baseSpeed - smoothedBoostRef.current;
        offsetRef.current += speed * dt;

        const half = halfWidthRef.current;
        if (offsetRef.current <= -half) {
          offsetRef.current += half;
        } else if (offsetRef.current > 0) {
          offsetRef.current -= half;
        }

        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      io?.disconnect();
    };
  }, [effectsDisabled, scrollVelocityRef]);

  const renderItem = (item: MarqueeItem, duplicate: boolean) => (
    <div
      key={duplicate ? `${item.id}-dup` : item.id}
      aria-hidden={duplicate || undefined}
      className={cn(
        "flex shrink-0 items-center gap-6 px-6 py-3",
        isDark ? "text-white/85" : "text-brand-black"
      )}
    >
      <span
        className="h-1.5 w-1.5 rotate-45 bg-brand-orange"
        aria-hidden="true"
      />
      <span className="font-editorial text-lg tracking-wide sm:text-xl">
        {item.label}
      </span>
      {item.meta && (
        <span
          className={cn(
            "tabular-nums text-[10px] font-semibold uppercase tracking-[0.22em]",
            isDark ? "text-ember" : "text-brand-orange-ink"
          )}
        >
          {item.meta}
        </span>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={label}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHoverPaused(false);
        }
      }}
      className={cn(
        "marquee-root relative overflow-hidden border-y",
        isDark
          ? "border-white/12 bg-brand-black-soft text-white"
          : "border-black/12 bg-canvas-alt text-brand-black",
        className
      )}
    >
      <div className="mx-auto flex max-w-[1360px] items-center">
        <div className="relative flex-1 overflow-hidden">
          {/* Edge fade masks */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r to-transparent sm:w-20",
              isDark ? "from-brand-black-soft" : "from-canvas-alt"
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l to-transparent sm:w-20",
              isDark ? "from-brand-black-soft" : "from-canvas-alt"
            )}
          />

          {effectsDisabled ? (
            <div className="flex flex-wrap items-center justify-center py-2">
              {items.map((item) => renderItem(item, false))}
            </div>
          ) : (
            <div ref={trackRef} className="marquee-track py-1.5 will-change-transform">
              {items.map((item) => renderItem(item, false))}
              {items.map((item) => renderItem(item, true))}
            </div>
          )}
        </div>

        {!effectsDisabled && (
          <div
            className={cn(
              "relative z-20 shrink-0 border-l px-3 py-2 sm:px-5",
              isDark
                ? "border-white/12 bg-brand-black-soft"
                : "border-black/12 bg-canvas-alt"
            )}
          >
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play scrolling strip" : "Pause scrolling strip"}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-[2px] border transition-colors",
                isDark
                  ? "border-white/20 text-white/80 hover:border-brand-orange hover:text-brand-orange"
                  : "border-black/20 text-brand-black hover:border-brand-orange-ink hover:text-brand-orange-ink"
              )}
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
