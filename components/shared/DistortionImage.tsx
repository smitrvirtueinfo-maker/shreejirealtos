"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { useFinePointerMotion } from "@/components/shared/MotionPrimitives";
import { cn } from "@/lib/utils";

interface DistortionImageProps extends Omit<ImageProps, "className"> {
  className?: string;
  imageClassName?: string;
  intensity?: number;
  children?: React.ReactNode;
}

/**
 * Architectural cursor-reactive image refraction surface.
 * Uses pointer-velocity-driven SVG displacement + specular light tracking on
 * fine desktop pointers, automatically falling back to crisp static <Image>
 * on touch devices, reduced motion, and "Reduce effects".
 */
export function DistortionImage({
  className,
  imageClassName,
  intensity = 16,
  children,
  alt,
  ...imgProps
}: DistortionImageProps) {
  const fineMotion = useFinePointerMotion();
  const rawId = useId();
  const filterId = `distort-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const dispMapRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);

  const [hovered, setHovered] = useState(false);

  const stateRef = useRef({
    targetScale: 0,
    currentScale: 0,
    px: 0.5,
    py: 0.5,
    lastX: 0,
    lastY: 0,
    shiftX: 0,
    shiftY: 0,
    freq: 0.015,
    active: false,
  });

  useEffect(() => {
    const wrapEl = imgWrapRef.current;
    if (!fineMotion || !hovered) {
      if (wrapEl) {
        wrapEl.style.filter = "none";
        wrapEl.style.transform = "translate3d(0,0,0) scale(1)";
      }
      return;
    }

    let rafId = 0;
    const s = stateRef.current;

    const tick = () => {
      s.targetScale *= 0.9;
      s.currentScale += (s.targetScale - s.currentScale) * 0.16;

      const targetShiftX = (s.px - 0.5) * -12;
      const targetShiftY = (s.py - 0.5) * -12;
      s.shiftX += (targetShiftX - s.shiftX) * 0.12;
      s.shiftY += (targetShiftY - s.shiftY) * 0.12;

      if (dispMapRef.current) {
        dispMapRef.current.setAttribute("scale", s.currentScale.toFixed(2));
      }
      if (turbRef.current) {
        const bf = 0.012 + Math.min(0.018, s.currentScale * 0.0008);
        turbRef.current.setAttribute("baseFrequency", `${bf.toFixed(4)} ${(bf * 1.4).toFixed(4)}`);
      }
      if (wrapEl) {
        wrapEl.style.filter =
          s.currentScale > 0.35 ? `url(#${filterId})` : "none";
        wrapEl.style.transform = `translate3d(${s.shiftX.toFixed(2)}px, ${s.shiftY.toFixed(2)}px, 0) scale(1.06)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(320px circle at ${(s.px * 100).toFixed(1)}% ${(s.py * 100).toFixed(1)}%, rgba(241, 89, 44, 0.18), transparent 65%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (wrapEl) {
        wrapEl.style.filter = "none";
        wrapEl.style.transform = "translate3d(0,0,0) scale(1)";
      }
    };
  }, [fineMotion, hovered, filterId]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!fineMotion || e.pointerType !== "mouse") return;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.targetScale = intensity * 0.6;
    setHovered(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!fineMotion || e.pointerType !== "mouse") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;

    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;

    const speed = Math.min(28, Math.hypot(dx, dy));
    stateRef.current.targetScale = Math.min(intensity * 1.4, Math.max(4, speed * 0.85));
    stateRef.current.px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    stateRef.current.py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    stateRef.current.targetScale = 0;
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("relative overflow-hidden", className)}
    >
      {fineMotion && (
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence
                ref={turbRef}
                type="fractalNoise"
                baseFrequency="0.015 0.022"
                numOctaves={1}
                seed={7}
                result="noise"
              />
              <feDisplacementMap
                ref={dispMapRef}
                in="SourceGraphic"
                in2="noise"
                scale={0}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <div
        ref={imgWrapRef}
        className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
      >
        <Image alt={alt} {...imgProps} className={cn("object-cover", imageClassName)} />
      </div>

      {fineMotion && (
        <div
          ref={sheenRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-10 transition-opacity duration-300",
            hovered ? "opacity-100" : "opacity-0"
          )}
        />
      )}

      {children}
    </div>
  );
}
