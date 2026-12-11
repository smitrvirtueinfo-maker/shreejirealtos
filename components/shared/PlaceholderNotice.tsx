import React from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlaceholderNoticeProps {
  title?: string;
  message: string;
  tone?: "light" | "dark";
  className?: string;
}

export function PlaceholderNotice({
  title = "Advisory Notice",
  message,
  tone = "light",
  className,
}: PlaceholderNoticeProps) {
  const isDark = tone === "dark";

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-3 rounded-[4px] border border-l-2 px-4 py-3 text-xs leading-relaxed",
        isDark
          ? "border-white/12 border-l-brand-orange bg-surface-charcoal/85 text-white/85"
          : "border-hairline-light border-l-brand-orange-ink bg-white/80 text-slate",
        className
      )}
    >
      <Info
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          isDark ? "text-brand-orange" : "text-brand-orange-ink"
        )}
        aria-hidden="true"
      />
      <div>
        <span
          className={cn(
            "font-semibold uppercase tracking-[0.16em]",
            isDark ? "text-brand-orange" : "text-brand-black"
          )}
        >
          {title}:{" "}
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
