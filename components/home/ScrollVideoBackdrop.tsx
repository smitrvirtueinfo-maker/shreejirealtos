"use client";

import React, { useEffect, useRef, useState } from "react";

const HD_FRAME_COUNT = 240;
const MOBILE_FRAME_COUNT = 120;

function padFrame(n: number): string {
  return String(n).padStart(3, "0");
}

export function ScrollVideoBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const totalFrames = isMobile ? MOBILE_FRAME_COUNT : HD_FRAME_COUNT;
    const folder = isMobile ? "/frames/mobile" : "/frames/hd";

    const images: (HTMLImageElement | null)[] = new Array(totalFrames).fill(null);
    const loaded: boolean[] = new Array(totalFrames).fill(false);
    let loadedCount = 0;
    let cancelled = false;

    let currentFrame = 0;
    let targetFrame = 0;
    let lastDrawnIdx = -1;
    let rafId = 0;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        lastDrawnIdx = -1;
      }
    };

    const drawCover = (img: HTMLImageElement) => {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || 1920;
      const ih = img.naturalHeight || 1080;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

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

    const computeTargetFrame = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetFrame = progress * (totalFrames - 1);
    };

    const tick = () => {
      if (cancelled) return;
      // Smooth lerp toward target scroll frame
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) > 0.01) {
        currentFrame += diff * 0.16;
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

      rafId = window.requestAnimationFrame(tick);
    };

    // Priority order: frame 0 first, then coarse stride (every 8th), then remaining
    const order: number[] = [0];
    for (let i = 8; i < totalFrames; i += 8) order.push(i);
    for (let i = 0; i < totalFrames; i++) {
      if (i !== 0 && i % 8 !== 0) order.push(i);
    }

    let queueIdx = 0;
    const concurrency = isMobile ? 4 : 8;

    const loadNext = () => {
      if (cancelled || queueIdx >= order.length) return;
      const frameIdx = order[queueIdx++];
      const img = new Image();
      img.decoding = "async";
      img.src = `${folder}/frame_${padFrame(frameIdx + 1)}.webp`;
      img.onload = () => {
        if (cancelled) return;
        images[frameIdx] = img;
        loaded[frameIdx] = true;
        loadedCount++;
        if (frameIdx === 0) {
          setIsReady(true);
          drawCover(img);
          lastDrawnIdx = 0;
        }
        setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
        loadNext();
      };
      img.onerror = () => {
        if (cancelled) return;
        loadNext();
      };
    };

    updateCanvasSize();
    computeTargetFrame();

    for (let c = 0; c < concurrency; c++) {
      loadNext();
    }

    window.addEventListener("scroll", computeTargetFrame, { passive: true });
    window.addEventListener("resize", updateCanvasSize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", computeTargetFrame);
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090B0E]"
    >
      <canvas
        ref={canvasRef}
        className={`h-full w-full transition-opacity duration-500 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* Subtle dark atmospheric scrim so foreground typography stays crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#090B0E]/65 via-[#090B0E]/35 to-[#090B0E]/75" />

      {/* Subtle loading indicator while initial keyframes buffer */}
      {loadProgress < 100 && (
        <div className="fixed bottom-4 left-4 z-20 rounded-full border border-white/15 bg-[#090B0E]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-gold backdrop-blur-md">
          Optimizing HD Timeline {loadProgress}%
        </div>
      )}
    </div>
  );
}
