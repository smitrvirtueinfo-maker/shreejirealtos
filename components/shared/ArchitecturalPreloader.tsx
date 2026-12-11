"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { MOTION } from "@/lib/tokens";
import { cn } from "@/lib/utils";

let hasPlayedInitialIntro = false;

export function ArchitecturalPreloader() {
  const pathname = usePathname();
  const { effectsDisabled, markPreloaderDone } = useImmersive();

  const shouldShowOnMount = pathname === "/" && !hasPlayedInitialIntro;
  const [phase, setPhase] = useState<"counting" | "revealing" | "done">(() =>
    shouldShowOnMount ? "counting" : "done"
  );
  const [progress, setProgress] = useState(0);
  const doneCalledRef = useRef(false);

  useEffect(() => {
    if (effectsDisabled || pathname !== "/" || hasPlayedInitialIntro) {
      if (!doneCalledRef.current) {
        doneCalledRef.current = true;
        markPreloaderDone();
      }
      const id = window.requestAnimationFrame(() => setPhase("done"));
      return () => window.cancelAnimationFrame(id);
    }

    hasPlayedInitialIntro = true;
    const startTime = performance.now();
    let cancelled = false;
    let fontsReady = false;
    let docReady = document.readyState === "complete";
    let imagesReady = false;
    let revealed = false;
    let rafId = 0;
    let finishTimer = 0;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          fontsReady = true;
        })
        .catch(() => {
          fontsReady = true;
        });
    } else {
      fontsReady = true;
    }

    const onDocLoad = () => {
      docReady = true;
    };
    if (!docReady) {
      window.addEventListener("load", onDocLoad, { once: true });
    }

    const checkCriticalImages = () => {
      const imgs = Array.from(document.images).filter(
        (img) => img.fetchPriority === "high" || img.loading !== "lazy"
      );
      if (imgs.length === 0) {
        imagesReady = true;
        return 1;
      }
      const completed = imgs.filter((img) => img.complete).length;
      const ratio = completed / imgs.length;
      if (completed === imgs.length) imagesReady = true;
      return ratio;
    };

    let currentVal = 4;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const imgRatio = checkCriticalImages();

      const assetScore =
        (docReady ? 0.35 : 0.15) +
        (fontsReady ? 0.35 : 0.12) +
        imgRatio * 0.3;

      const timeGate = Math.min(1, elapsed / MOTION.preloader.minDurationMs);
      const timedOut = elapsed >= MOTION.preloader.maxWaitMs;
      const target = timedOut
        ? 100
        : Math.min(100, Math.round(assetScore * timeGate * 100));

      currentVal += (target - currentVal) * 0.22;
      if (target >= 99 && currentVal > 98.4) {
        currentVal = 100;
      }

      const rounded = Math.min(100, Math.max(0, Math.round(currentVal)));
      setProgress(rounded);

      const readyToExit =
        (rounded >= 100 &&
          elapsed >= MOTION.preloader.minDurationMs &&
          (fontsReady && (docReady || imagesReady))) ||
        timedOut;

      if (readyToExit && !revealed) {
        revealed = true;
        setProgress(100);
        setPhase("revealing");
        if (!doneCalledRef.current) {
          doneCalledRef.current = true;
          markPreloaderDone();
        }
        finishTimer = window.setTimeout(() => {
          if (!cancelled) setPhase("done");
        }, MOTION.preloader.curtainMs);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
      window.removeEventListener("load", onDocLoad);
    };
  }, [effectsDisabled, pathname, markPreloaderDone]);

  if (effectsDisabled || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "shreeji-preloader pointer-events-none fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-obsidian px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-14",
        phase === "revealing" && "shreeji-preloader--exiting"
      )}
    >
      {/* Subtle 80px Architectural Grid & Radial Glow */}
      <div className="arch-grid-dark pointer-events-none absolute inset-0 opacity-65" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-orange/14 blur-[150px]" />

      {/* Top Architectural Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/12 pb-4 text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-light">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rotate-45 bg-brand-orange" />
          <span>Shreeji Realtors &bull; Ahmedabad</span>
        </span>
        <span className="tabular-nums text-ember">23.0225&deg; N / 72.5714&deg; E</span>
      </div>

      {/* Center Monogram Reveal Plate */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-[2px] border border-white/15 bg-canvas p-3 shadow-[0_24px_60px_-20px_rgba(241,89,44,0.35)] sm:h-28 sm:w-28">
          <Image
            src="/branding/logos/shreeji-official-icon.png"
            alt=""
            width={88}
            height={88}
            priority
            className="h-full w-full object-contain"
          />
          <span
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-orange transition-transform duration-150"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        <p className="mt-7 font-editorial text-2xl italic tracking-tight text-ember sm:text-3xl">
          &ldquo;Where Life Finds Its Address.&rdquo;
        </p>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/60">
          Architectural Real Estate Consultancy
        </p>
      </div>

      {/* Bottom Progress Counter & Hairline Rail */}
      <div className="relative z-10">
        <div className="flex items-end justify-between gap-4 pb-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-light">
            Initializing Portfolio
          </span>
          <span className="font-editorial text-5xl font-medium leading-none tabular-nums text-white sm:text-6xl">
            {String(progress).padStart(2, "0")}
            <span className="ml-1 text-xl text-brand-orange">%</span>
          </span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-white/12">
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-brand-orange via-ember to-brand-orange transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
