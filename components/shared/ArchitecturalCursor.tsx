"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useFinePointerMotion } from "@/components/shared/MotionPrimitives";
import { IMMERSIVE_QUALITY, MOTION } from "@/lib/tokens";

type CursorMode = "default" | "interactive" | "label" | "hidden";

function resolveCursorLabel(attr: string | null, customLabel: string | null): string | null {
  if (customLabel) return customLabel;
  if (!attr) return null;
  const key = attr as keyof typeof IMMERSIVE_QUALITY.cursorLabels;
  return IMMERSIVE_QUALITY.cursorLabels[key] ?? null;
}

/**
 * Contextual architectural cursor reticle for desktop fine pointers.
 * Preserves the native pointer at all times and disables automatically
 * on touch devices, prefers-reduced-motion, or when "Reduce effects" is active.
 */
export function ArchitecturalCursor() {
  const enabled = useFinePointerMotion();
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  const beadX = useSpring(rawX, { stiffness: 760, damping: 44, mass: 0.14 });
  const beadY = useSpring(rawY, { stiffness: 760, damping: 44, mass: 0.14 });
  const ringX = useSpring(rawX, MOTION.springs.cursor);
  const ringY = useSpring(rawY, MOTION.springs.cursor);

  const lastModeRef = useRef<CursorMode>("default");
  const lastLabelRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("input, textarea, select, [data-cursor='hidden']")) {
        if (lastModeRef.current !== "hidden") {
          lastModeRef.current = "hidden";
          lastLabelRef.current = null;
          setMode("hidden");
          setLabel(null);
        }
        return;
      }

      const cursorHost = target.closest<HTMLElement>("[data-cursor]");
      if (cursorHost) {
        const attr = cursorHost.getAttribute("data-cursor");
        const customLabel = cursorHost.getAttribute("data-cursor-label");
        const resolved = resolveCursorLabel(attr, customLabel);
        if (resolved) {
          if (lastModeRef.current !== "label" || lastLabelRef.current !== resolved) {
            lastModeRef.current = "label";
            lastLabelRef.current = resolved;
            setMode("label");
            setLabel(resolved);
          }
          return;
        }
      }

      if (target.closest("a, button, summary, [role='button'], [role='tab']")) {
        if (lastModeRef.current !== "interactive") {
          lastModeRef.current = "interactive";
          lastLabelRef.current = null;
          setMode("interactive");
          setLabel(null);
        }
        return;
      }

      if (lastModeRef.current !== "default") {
        lastModeRef.current = "default";
        lastLabelRef.current = null;
        setMode("default");
        setLabel(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setPressed(true);
    };
    const onPointerUp = () => setPressed(false);
    const onPointerLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible || mode === "hidden") return null;

  const isLabel = mode === "label" && Boolean(label);
  const isInteractive = mode === "interactive";
  const ringWidth = isLabel ? Math.max(66, (label?.length ?? 4) * 9 + 26) : isInteractive ? 38 : 24;
  const ringHeight = isLabel ? 32 : isInteractive ? 38 : 24;

  return (
    <>
      {/* Outer Adaptive Architectural Reticle / Contextual Label */}
      <motion.div
        aria-hidden="true"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        className="pointer-events-none fixed left-0 top-0 z-[70] hidden items-center justify-center lg:flex"
      >
        <motion.div
          animate={{
            width: ringWidth,
            height: ringHeight,
            scale: pressed ? 0.88 : 1,
            borderRadius: isLabel ? 999 : 999,
            borderColor:
              mode === "default"
                ? "rgba(241, 89, 44, 0.48)"
                : "rgba(241, 89, 44, 0.92)",
            backgroundColor: isLabel
              ? "rgba(5, 5, 5, 0.88)"
              : isInteractive
              ? "rgba(241, 89, 44, 0.08)"
              : "transparent",
          }}
          transition={{ duration: 0.22, ease: MOTION.ease }}
          className="flex items-center justify-center border shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] backdrop-blur-[2px]"
        >
          {isLabel && (
            <span className="whitespace-nowrap px-2.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-white">
              {label}
            </span>
          )}
        </motion.div>
      </motion.div>

      {/* Precision Center Reticle Bead */}
      {!isLabel && (
        <motion.div
          aria-hidden="true"
          style={{ x: beadX, y: beadY, translateX: "-50%", translateY: "-50%" }}
          animate={{
            scale: pressed ? 0.7 : isInteractive ? 1.35 : 1,
            opacity: isInteractive ? 0.9 : 0.75,
          }}
          transition={{ duration: 0.16, ease: MOTION.ease }}
          className="pointer-events-none fixed left-0 top-0 z-[71] hidden h-1.5 w-1.5 rounded-full bg-brand-orange lg:block"
        />
      )}
    </>
  );
}
