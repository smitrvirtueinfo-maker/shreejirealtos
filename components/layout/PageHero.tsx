import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: "dark" | "ivory";
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  tone = "dark",
}: PageHeroProps) {
  const isDark = tone === "dark";

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b pt-28 pb-14 md:pt-36 md:pb-20",
        isDark
          ? "border-brand-orange/40 bg-brand-black text-white"
          : "border-black/10 bg-canvas text-brand-black"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0",
          isDark ? "bg-arch-grid-dark opacity-70" : "bg-arch-grid opacity-80"
        )}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol
              className={cn(
                "flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              <li>
                <Link
                  href="/"
                  className={cn(
                    "transition-colors",
                    isDark ? "hover:text-brand-orange" : "hover:text-brand-black"
                  )}
                >
                  Home
                </Link>
              </li>
              {breadcrumbs.map((crumb, idx) => (
                <li key={crumb.label} className="flex items-center gap-2">
                  <ChevronRight
                    className={cn("h-3 w-3", isDark ? "text-brand-orange" : "text-brand-orange-ink")}
                    aria-hidden="true"
                  />
                  {crumb.href && idx < breadcrumbs.length - 1 ? (
                    <Link
                      href={crumb.href}
                      className={cn(
                        "transition-colors",
                        isDark ? "hover:text-brand-orange" : "hover:text-brand-black"
                      )}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={cn("font-medium", isDark ? "text-white" : "text-brand-black")}>
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          className={cn(
            "mb-4 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1",
            isDark
              ? "border-brand-orange/45 bg-brand-orange/12"
              : "border-brand-orange/45 bg-white"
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

        <h1 className="font-editorial max-w-4xl text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h1>

        {description && (
          <p
            className={cn(
              "mt-5 max-w-2xl text-base leading-relaxed sm:text-lg",
              isDark ? "text-slate-light" : "text-slate"
            )}
          >
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
