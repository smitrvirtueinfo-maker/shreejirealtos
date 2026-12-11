import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { Eyebrow, DisplayHeading } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow: string;
  index?: string;
  title: React.ReactNode;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: "dark" | "ivory";
  backgroundImage?: string;
  aside?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  index,
  title,
  description,
  breadcrumbs,
  tone = "dark",
  backgroundImage,
  aside,
}: PageHeroProps) {
  const isDark = tone === "dark";

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b pt-32 pb-16 md:pt-40 md:pb-24",
        isDark
          ? "noir-grain border-white/12 bg-obsidian text-white"
          : "border-black/10 bg-canvas text-brand-black"
      )}
    >
      {backgroundImage && isDark && (
        <>
          <Image
            src={backgroundImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-28"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/78 to-obsidian/60"
          />
        </>
      )}

      <div
        className={cn(
          "pointer-events-none absolute inset-0",
          isDark ? "arch-grid-dark opacity-70" : "arch-grid opacity-75"
        )}
        aria-hidden="true"
      />

      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-brand-orange/14 blur-[140px]"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol
              className={cn(
                "flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em]",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              <li>
                <Link
                  href="/"
                  className={cn(
                    "link-underline inline-block",
                    isDark
                      ? "hover:text-white focus-visible:text-white"
                      : "hover:text-brand-black focus-visible:text-brand-black"
                  )}
                >
                  Home
                </Link>
              </li>
              {breadcrumbs.map((crumb, idx) => (
                <li key={crumb.label} className="flex items-center gap-2">
                  <ChevronRight
                    className={cn(
                      "h-3 w-3",
                      isDark ? "text-brand-orange" : "text-brand-orange-ink"
                    )}
                    aria-hidden="true"
                  />
                  {crumb.href && idx < breadcrumbs.length - 1 ? (
                    <Link
                      href={crumb.href}
                      className={cn(
                        "link-underline inline-block",
                        isDark
                          ? "hover:text-white focus-visible:text-white"
                          : "hover:text-brand-black focus-visible:text-brand-black"
                      )}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        "font-semibold",
                        isDark ? "text-white" : "text-brand-black"
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className={aside ? "lg:col-span-8" : "lg:col-span-10"}>
            <Eyebrow
              index={index}
              tone={isDark ? "dark" : "light"}
              className="mb-5"
            >
              {eyebrow}
            </Eyebrow>

            <DisplayHeading
              as="h1"
              size="hero"
              tone={isDark ? "dark" : "light"}
              className="max-w-4xl"
            >
              <SplitTextReveal immediate>{title}</SplitTextReveal>
            </DisplayHeading>

            {description && (
              <p
                className={cn(
                  "mt-6 max-w-2xl text-sm leading-relaxed sm:text-base",
                  isDark ? "text-slate-light" : "text-slate"
                )}
              >
                {description}
              </p>
            )}
          </div>

          {aside && <div className="lg:col-span-4">{aside}</div>}
        </div>
      </div>

      {/* Subtle architectural bottom accent tick */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-px w-32 bg-brand-orange sm:w-48"
      />
    </section>
  );
}
