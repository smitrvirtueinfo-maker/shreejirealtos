import React from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/real-estate";
import { DistortionImage } from "@/components/shared/DistortionImage";
import { SharedElementTransition } from "@/components/shared/RouteTransition";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  tone = "light",
  indexLabel,
}: {
  project: Project;
  tone?: "light" | "dark";
  indexLabel?: string;
}) {
  const isDark = tone === "dark";

  return (
    <article
      data-stagger-item
      data-cursor="explore"
      className={cn(
        "hover-lift group flex flex-col overflow-hidden rounded-[4px]",
        isDark
          ? "editorial-card-dark text-white"
          : "editorial-card text-brand-black"
      )}
    >
      <div className="hover-zoom hover-sheen relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
        <SharedElementTransition name={`project-hero-${project.slug}`}>
          <div className="relative h-full w-full">
            <DistortionImage
              src={project.heroImage}
              alt={project.name}
              fill
              unoptimized={project.heroImage.startsWith("http")}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-full w-full"
            />
          </div>
        </SharedElementTransition>
        <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/20 to-transparent opacity-90 group-hover:opacity-100" />
        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-orange-btn px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
            {project.type}
          </span>
        </div>
        {indexLabel && (
          <span className="tabular-nums pointer-events-none absolute bottom-3 right-4 z-10 font-editorial text-3xl font-medium text-white/55">
            {indexLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div
          className={cn(
            "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]",
            isDark ? "text-brand-orange" : "text-brand-orange-ink"
          )}
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{project.locality}</span>
        </div>

        <h3
          className={cn(
            "mt-3 font-editorial text-2xl font-medium tracking-tight sm:text-3xl",
            isDark ? "text-white" : "text-brand-black"
          )}
        >
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-forward"]}
            className={isDark ? "hover-title-dark" : "hover-title"}
          >
            {project.name}
          </Link>
        </h3>

        <p
          className={cn(
            "mt-2.5 text-sm leading-relaxed",
            isDark ? "text-slate-light" : "text-slate"
          )}
        >
          {project.tagline}
        </p>

        <div
          className={cn(
            "mt-6 grid grid-cols-2 gap-4 border-y py-4 text-xs",
            isDark
              ? "border-white/12 text-white/90"
              : "border-black/12 text-brand-black"
          )}
        >
          <div>
            <span
              className={cn(
                "block text-[10px] uppercase tracking-[0.18em]",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              Configurations
            </span>
            <span className="mt-1 block font-medium">
              {project.configurations}
            </span>
          </div>
          <div>
            <span
              className={cn(
                "block text-[10px] uppercase tracking-[0.18em]",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              Area Range
            </span>
            <span className="mt-1 block tabular-nums font-medium">
              {project.areaRange}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span
            className={cn(
              "text-[10px] font-medium uppercase tracking-[0.16em]",
              isDark ? "text-slate-light" : "text-slate"
            )}
          >
            {project.status}
          </span>
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-forward"]}
            className={cn(
              "link-arrow inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors",
              isDark
                ? "text-brand-orange hover:text-white focus-visible:text-white"
                : "text-brand-black hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
            )}
          >
            <span className="link-underline">Explore Project</span>
            <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
