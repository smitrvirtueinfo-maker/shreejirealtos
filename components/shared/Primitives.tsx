import React from "react";
import { SPACING } from "@/lib/tokens";
import { cn } from "@/lib/utils";

export function Container({
  children,
  size = "default",
  className,
}: {
  children: React.ReactNode;
  size?: "default" | "narrow";
  className?: string;
}) {
  return (
    <div
      className={cn(
        size === "narrow" ? SPACING.containerNarrow : SPACING.container,
        className
      )}
    >
      {children}
    </div>
  );
}

export function Hairline({
  tone = "light",
  orientation = "horizontal",
  className,
}: {
  tone?: "light" | "dark" | "orange";
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const toneClass =
    tone === "orange"
      ? "bg-brand-orange/45"
      : tone === "dark"
      ? "bg-white/12"
      : "bg-black/12";

  return (
    <div
      aria-hidden="true"
      className={cn(
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        toneClass,
        className
      )}
    />
  );
}

export function Eyebrow({
  children,
  index,
  tone = "light",
  accent = "orange",
  align = "left",
  className,
}: {
  children: React.ReactNode;
  index?: string;
  tone?: "light" | "dark";
  accent?: "orange" | "ember";
  align?: "left" | "center";
  className?: string;
}) {
  const isDark = tone === "dark";
  const isEmber = accent === "ember";

  const textColor = isDark
    ? isEmber
      ? "text-ember"
      : "text-brand-orange"
    : isEmber
    ? "text-ember-ink"
    : "text-brand-orange-ink";

  const lineColor = isDark
    ? isEmber
      ? "bg-ember/70"
      : "bg-brand-orange"
    : isEmber
    ? "bg-ember-ink/60"
    : "bg-brand-orange-ink";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-3",
        align === "center" && "justify-center",
        className
      )}
    >
      <span className={cn("h-px w-7 shrink-0", lineColor)} aria-hidden="true" />
      {index && (
        <span
          className={cn(
            "tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em]",
            isDark ? "text-white/55" : "text-slate"
          )}
        >
          {index}
        </span>
      )}
      <span
        className={cn(
          "text-[11px] font-semibold uppercase tracking-[0.24em]",
          textColor
        )}
      >
        {children}
      </span>
    </div>
  );
}

export function DisplayHeading({
  as = "h2",
  size = "section",
  tone = "light",
  className,
  children,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  size?: "hero" | "section" | "subsection" | "card";
  tone?: "light" | "dark";
  className?: string;
  children: React.ReactNode;
}) {
  const Tag = as;
  const sizeClass =
    size === "hero"
      ? "text-display-hero"
      : size === "subsection"
      ? "text-display-sub"
      : size === "card"
      ? "text-display-card"
      : "text-display-section";

  return (
    <Tag
      className={cn(
        sizeClass,
        tone === "dark" ? "text-white" : "text-brand-black",
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function Section({
  children,
  id,
  tone = "ivory",
  spacing = "editorial",
  grid = false,
  grain = false,
  glow = "none",
  hairlineTop = false,
  hairlineBottom = false,
  className,
  ariaLabel,
}: {
  children: React.ReactNode;
  id?: string;
  tone?: "noir" | "charcoal" | "ivory" | "white";
  spacing?: "editorial" | "compact" | "none";
  grid?: boolean;
  grain?: boolean;
  glow?: "none" | "top-right" | "bottom-left" | "center";
  hairlineTop?: boolean;
  hairlineBottom?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const isDark = tone === "noir" || tone === "charcoal";
  const bgClass =
    tone === "noir"
      ? "bg-obsidian text-white"
      : tone === "charcoal"
      ? "bg-brand-black-soft text-white"
      : tone === "white"
      ? "bg-surface text-brand-black"
      : "bg-canvas text-brand-black";

  const spaceClass =
    spacing === "editorial"
      ? SPACING.sectionY
      : spacing === "compact"
      ? SPACING.sectionYCompact
      : "";

  const borderClass = cn(
    hairlineTop && (isDark ? "border-t border-white/12" : "border-t border-black/10"),
    hairlineBottom && (isDark ? "border-b border-white/12" : "border-b border-black/10")
  );

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(
        "relative overflow-x-clip",
        bgClass,
        spaceClass,
        borderClass,
        grain && "noir-grain",
        className
      )}
    >
      {grid && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            isDark ? "arch-grid-dark opacity-70" : "arch-grid opacity-75"
          )}
        />
      )}
      {glow !== "none" && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[150px]",
            isDark ? "bg-brand-orange/14" : "bg-brand-orange/8",
            glow === "top-right" && "-right-24 -top-24",
            glow === "bottom-left" && "-bottom-28 -left-24",
            glow === "center" && "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          )}
        />
      )}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
