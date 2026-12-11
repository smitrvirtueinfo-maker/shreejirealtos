"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { useSceneActive } from "@/components/3d/useSceneActive";
import { cn } from "@/lib/utils";

const HD_FRAME_COUNT = 200;
const MOBILE_FRAME_COUNT = 120;

function padFrame(n: number): string {
  return String(n).padStart(3, "0");
}

export function HeroSection() {
  const { effectsDisabled } = useImmersive();
  const shouldReduceMotion = effectsDisabled;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetProgressRef = useRef(0);
  const [canvasReady, setCanvasReady] = useState(false);

  const isHeroActive = useSceneActive(trackRef, !shouldReduceMotion);
  const isHeroActiveRef = useRef(isHeroActive);
  useEffect(() => {
    isHeroActiveRef.current = isHeroActive;
  }, [isHeroActive]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.2,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    targetProgressRef.current = Math.min(1, Math.max(0, latest));
  });

  // 3 Framer Motion scroll-choreographed text beats (compositor-only opacity + y)
  const beat1Opacity = useTransform(scrollYProgress, [0, 0.26, 0.34], [1, 1, 0]);
  const beat1Y = useTransform(scrollYProgress, [0, 0.34], [0, -18]);

  const beat2Opacity = useTransform(
    scrollYProgress,
    [0.28, 0.38, 0.60, 0.68],
    [0, 1, 1, 0]
  );
  const beat2Y = useTransform(scrollYProgress, [0.28, 0.38, 0.68], [18, 0, -18]);

  const beat3Opacity = useTransform(scrollYProgress, [0.62, 0.72, 1], [0, 1, 1]);
  const beat3Y = useTransform(scrollYProgress, [0.62, 0.72, 1], [18, 0, 0]);

  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const totalFrames = isMobile ? MOBILE_FRAME_COUNT : HD_FRAME_COUNT;
    const folder = isMobile ? "/frames/hero-mobile" : "/frames/hero-hd";

    const images: (HTMLImageElement | null)[] = new Array(totalFrames).fill(null);
    const loaded: boolean[] = new Array(totalFrames).fill(false);
    let cancelled = false;

    let currentFrame = 0;
    let lastDrawnIdx = -1;
    let rafId = 0;

    const updateCanvasSize = () => {
      const parent = canvas.parentElement;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w =
        rect.width > 0 ? rect.width : parent ? parent.clientWidth : window.innerWidth;
      const h =
        rect.height > 0 ? rect.height : parent ? parent.clientHeight : window.innerHeight;
      const nextW = Math.max(1, Math.round(w * dpr));
      const nextH = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        lastDrawnIdx = -1;
      }
    };

    const drawCover = (img: HTMLImageElement) => {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || 1440;
      const ih = img.naturalHeight || 810;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = Math.round(iw * scale);
      const dh = Math.round(ih * scale);
      const dx = Math.round((cw - dw) / 2);
      const dy = Math.round((ch - dh) / 2);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const findNearestLoaded = (idx: number): number => {
      if (loaded[idx]) return idx;
      for (let offset = 1; offset < totalFrames; offset++) {
        if (idx - offset >= 0 && loaded[idx - offset]) return idx - offset;
        if (idx + offset < totalFrames && loaded[idx + offset]) return idx + offset;
      }
      return -1;
    };

    const tick = () => {
      if (cancelled) return;

      if (isHeroActiveRef.current) {
        const targetFrame = targetProgressRef.current * (totalFrames - 1);
        const diff = targetFrame - currentFrame;

        if (Math.abs(diff) > 0.02) {
          currentFrame += diff * 0.26;
        } else {
          currentFrame = targetFrame;
        }

        const desiredIdx = Math.min(
          totalFrames - 1,
          Math.max(0, Math.round(currentFrame))
        );
        const renderIdx = findNearestLoaded(desiredIdx);

        if (renderIdx !== -1 && renderIdx !== lastDrawnIdx) {
          const img = images[renderIdx];
          if (img && img.complete && img.naturalWidth > 0) {
            drawCover(img);
            lastDrawnIdx = renderIdx;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Multi-pass progressive load: keyframe 0 first -> stride 16 -> stride 4 -> rest
    const seen = new Set<number>();
    const order: number[] = [];
    const pushFrame = (i: number) => {
      if (i >= 0 && i < totalFrames && !seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    };

    pushFrame(0);
    for (let i = 0; i < totalFrames; i += 16) pushFrame(i);
    for (let i = 0; i < totalFrames; i += 4) pushFrame(i);
    for (let i = 0; i < totalFrames; i++) pushFrame(i);

    let queueIdx = 0;
    const concurrency = isMobile ? 4 : 6;

    const loadNext = () => {
      if (cancelled || queueIdx >= order.length) return;
      const frameIdx = order[queueIdx++];
      const img = new Image();
      img.decoding = "async";
      img.src = `${folder}/frame_${padFrame(frameIdx + 1)}.webp`;
      img.onload = () => {
        if (cancelled) return;
        const markReady = () => {
          if (cancelled) return;
          images[frameIdx] = img;
          loaded[frameIdx] = true;
          if (frameIdx === 0) {
            setCanvasReady(true);
            drawCover(img);
            lastDrawnIdx = frameIdx;
          }
          loadNext();
        };

        if (typeof img.decode === "function") {
          img.decode().then(markReady).catch(markReady);
        } else {
          markReady();
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        loadNext();
      };
    };

    updateCanvasSize();
    for (let c = 0; c < concurrency; c++) {
      loadNext();
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateCanvasSize())
        : null;
    resizeObserver?.observe(canvas);

    window.addEventListener("resize", updateCanvasSize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, [shouldReduceMotion]);

  return (
    <section
      ref={trackRef}
      aria-label="Architectural transformation showcase"
      className={cn(
        "relative w-full bg-brand-black",
        shouldReduceMotion ? "h-auto" : "h-[300dvh]"
      )}
    >
      <div
        className={cn(
          "w-full overflow-hidden bg-brand-black",
          shouldReduceMotion
            ? "relative h-[82dvh] min-h-[560px]"
            : "sticky top-0 h-dvh min-h-[560px]"
        )}
      >
        {/* Instant First-Frame Poster Underneath Canvas */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            shouldReduceMotion
              ? "/frames/hero-hd/frame_200.webp"
              : "/frames/hero-hd/frame_001.webp"
          }
          alt="Shreeji Realtors architectural progression from land to finished luxury residence"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Smooth 60fps Scroll-Scrubbed Transformation Canvas */}
        {!shouldReduceMotion && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 h-full w-full transition-opacity duration-300",
              canvasReady ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {/* Classic Bottom-Left Vignette — Keeps Center & Right Photography Crisp */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/82 via-black/28 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/55 via-black/15 to-transparent sm:w-2/3"
          aria-hidden="true"
        />

        {/* Bottom-Left Aligned Text & Classic Pill CTAs */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1360px] flex-col justify-end px-5 pt-24 pb-10 sm:px-8 sm:pb-12 lg:px-12 lg:pb-14">
          <div className="max-w-xl">
            <div className="relative min-h-[168px] sm:min-h-[195px]">
              {!shouldReduceMotion ? (
                <>
                  {/* Beat 1: Foundation & Rise */}
                  <motion.div
                    style={{ opacity: beat1Opacity, y: beat1Y }}
                    className="absolute inset-x-0 bottom-0"
                  >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-orange/60 bg-black/70 px-3.5 py-1 backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                        01 &bull; Land to Landmark
                      </span>
                    </div>
                    <h1 className="font-editorial text-4xl font-medium leading-[1.06] tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                      From Vision to{" "}
                      <span className="italic text-brand-orange">Signature Address.</span>
                    </h1>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-sm sm:text-base">
                      Curating Ahmedabad&rsquo;s finest residential &amp; commercial
                      developments—from ground-up potential to turnkey living.
                    </p>
                  </motion.div>

                  {/* Beat 2: Crafted Interiors */}
                  <motion.div
                    style={{ opacity: beat2Opacity, y: beat2Y }}
                    className="pointer-events-none absolute inset-x-0 bottom-0"
                  >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-orange/60 bg-black/70 px-3.5 py-1 backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                        02 &bull; Crafted Interiors
                      </span>
                    </div>
                    <p className="font-editorial text-4xl font-medium leading-[1.06] tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                      Spaces That{" "}
                      <span className="italic text-brand-orange">Command Value.</span>
                    </p>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-sm sm:text-base">
                      Editorial photography, 360&deg; 3D digital twins, and discreet
                      positioning for discerning property owners.
                    </p>
                  </motion.div>

                  {/* Beat 3: Finished Sanctuary */}
                  <motion.div
                    style={{ opacity: beat3Opacity, y: beat3Y }}
                    className="pointer-events-none absolute inset-x-0 bottom-0"
                  >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-orange/60 bg-black/70 px-3.5 py-1 backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                        03 &bull; Where Life Finds Its Address
                      </span>
                    </div>
                    <p className="font-editorial text-4xl font-medium leading-[1.06] tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                      Sell or Acquire{" "}
                      <span className="italic text-brand-orange">With Confidence.</span>
                    </p>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-sm sm:text-base">
                      Connecting Ahmedabad&rsquo;s premier residences and commercial
                      spaces with vetted HNI &amp; institutional capital.
                    </p>
                  </motion.div>
                </>
              ) : (
                <div>
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-orange/60 bg-black/75 px-3.5 py-1">
                    <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                      Ahmedabad &bull; Private Property Advisory
                    </span>
                  </div>
                  <h1 className="font-editorial text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                    Where Life Finds{" "}
                    <span className="italic text-brand-orange">Its Address.</span>
                  </h1>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
                    Curated representation for property sellers and discerning
                    buyers across Ahmedabad.
                  </p>
                </div>
              )}
            </div>

            {/* Compact Classic Pill CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                data-cursor="open"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-orange-btn px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-lg transition-colors hover:bg-white hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Request Seller Valuation</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/properties"
                data-cursor="explore"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 bg-black/55 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white backdrop-blur-md transition-colors hover:border-brand-orange hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Classic Scroll Cue */}
            {!shouldReduceMotion && (
              <motion.div
                style={{ opacity: scrollHintOpacity }}
                className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80"
              >
                <ChevronDown className="h-4 w-4 animate-bounce text-brand-orange" aria-hidden="true" />
                <span>Scroll to watch the transformation</span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Slim Orange Scroll Progress Rail */}
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="absolute inset-x-0 bottom-0 z-20 h-1 bg-brand-orange"
          />
        )}
      </div>
    </section>
  );
}
