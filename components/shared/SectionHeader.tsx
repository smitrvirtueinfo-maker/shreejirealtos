import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeaderProps) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <div className={cn("max-w-3xl", isCenter && "mx-auto text-center", className)}>
      <div
        className={cn(
          "mb-4 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1",
          isDark
            ? "border-brand-orange/45 bg-brand-orange/12"
            : "border-brand-orange/40 bg-brand-orange/8",
          isCenter && "justify-center"
        )}
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-brand-orange"
          aria-hidden="true"
        />
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.22em]",
            isDark ? "text-brand-orange" : "text-brand-orange-ink"
          )}
        >
          {eyebrow}
        </span>
      </div>
      <h2
        className={cn(
          "font-editorial text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl",
          isDark ? "text-white" : "text-brand-black"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            isDark ? "text-slate-light" : "text-slate"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
