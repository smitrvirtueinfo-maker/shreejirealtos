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
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed",
        isDark
          ? "border-brand-orange/35 bg-brand-black-soft text-white/85"
          : "border-black/10 bg-canvas text-slate",
        className
      )}
    >
      <Info
        className={cn("mt-0.5 h-4 w-4 shrink-0", isDark ? "text-brand-orange" : "text-brand-orange-ink")}
        aria-hidden="true"
      />
      <div>
        <span
          className={cn(
            "font-semibold uppercase tracking-wider",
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
