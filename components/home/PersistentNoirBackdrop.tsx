"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";
import { detectWebGLCapability } from "@/components/3d/webglSupport";

const LazyPersistentNoirScene = dynamic(
  () => import("@/components/3d/PersistentNoirScene"),
  { ssr: false }
);

/**
 * Persistent WebGL architectural backdrop rendered ONLY on the homepage.
 * Defers mount until after initial idle/hydration, pauses whenever the Hero 3D
 * scene is active above the fold or the browser tab is hidden, and disables
 * automatically on low-end GPUs, reduced motion, or "Reduce effects".
 */
export function PersistentNoirBackdrop() {
  const { effectsDisabled, preloaderDone, scrollProgressRef, scrollVelocityRef } =
    useImmersive();

  const [mounted, setMounted] = useState(false);
  const [belowHero, setBelowHero] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (effectsDisabled || !preloaderDone) return;

    const cap = detectWebGLCapability();
    if (!cap.supported || cap.tier === "low") return;

    const scheduleMount = () => setMounted(true);
    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(scheduleMount, { timeout: 1200 });
    } else {
      timerId = window.setTimeout(scheduleMount, 600);
    }

    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [effectsDisabled, preloaderDone]);

  useEffect(() => {
    if (!mounted) return;

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    const checkScroll = () => {
      rafId = 0;
      const heroEl = document.querySelector<HTMLElement>(
        '[aria-label="Architectural transformation showcase"]'
      );
      if (!heroEl) {
        setBelowHero(true);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setBelowHero(rect.bottom < window.innerHeight * 0.9);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(checkScroll);
    };

    checkScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mounted]);

  if (effectsDisabled || !mounted || webglFailed) return null;

  const isActive = belowHero && tabVisible;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-45 transition-opacity duration-700"
      style={{ opacity: isActive ? 0.5 : 0 }}
    >
      <WebGLErrorBoundary fallback={null} onError={() => setWebglFailed(true)}>
        <LazyPersistentNoirScene
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
          active={isActive}
        />
      </WebGLErrorBoundary>
    </div>
  );
}
