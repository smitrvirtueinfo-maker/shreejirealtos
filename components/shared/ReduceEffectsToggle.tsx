"use client";

import React from "react";
import { Sparkles, EyeOff } from "lucide-react";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { cn } from "@/lib/utils";

export function ReduceEffectsToggle({
  variant = "compact",
  tone = "dark",
  className,
}: {
  variant?: "compact" | "labeled";
  tone?: "dark" | "light";
  className?: string;
}) {
  const { reduceEffects, prefersReducedMotion, toggleReduceEffects } = useImmersive();
  const isDark = tone === "dark";
  const isReduced = reduceEffects || prefersReducedMotion;

  return (
    <button
      type="button"
      onClick={toggleReduceEffects}
      disabled={prefersReducedMotion && !reduceEffects}
      aria-pressed={reduceEffects}
      aria-label={
        prefersReducedMotion
          ? "Motion reduced by system preference"
          : reduceEffects
          ? "Reduce effects enabled — click to restore full visual effects"
          : "Reduce effects disabled — click to simplify motion and 3D effects"
      }
      className={cn(
        "chip-interactive inline-flex items-center justify-center gap-2 rounded-[2px] border text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors disabled:opacity-60",
        variant === "compact" ? "h-10 px-3" : "min-h-11 px-3.5 py-2",
        isDark
          ? isReduced
            ? "border-brand-orange/70 bg-brand-orange/15 text-brand-orange"
            : "border-white/18 bg-white/5 text-white/85 hover:border-brand-orange/70 hover:text-brand-orange"
          : isReduced
          ? "border-brand-orange-ink bg-brand-orange/10 text-brand-orange-ink"
          : "border-black/18 bg-surface text-brand-black hover:border-brand-orange-ink hover:text-brand-orange-ink",
        className
      )}
    >
      {isReduced ? (
        <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
      )}
      {variant === "labeled" ? (
        <span>
          {prefersReducedMotion
            ? "Motion: System Reduced"
            : reduceEffects
            ? "Effects: Reduced"
            : "Reduce Effects"}
        </span>
      ) : (
        <span className="hidden xl:inline">
          {isReduced ? "Reduced" : "Effects"}
        </span>
      )}
    </button>
  );
}
