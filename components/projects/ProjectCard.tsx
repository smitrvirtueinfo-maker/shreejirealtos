import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowUpRight, Box } from "lucide-react";
import type { Project } from "@/types/real-estate";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  tone = "light",
}: {
  project: Project;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";

  return (
    <article
      data-stagger-item
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1",
        isDark
          ? "editorial-card-dark text-white hover:border-brand-orange/70"
          : "editorial-card text-brand-black hover:border-brand-orange/65 hover:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.22)]"
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-black">
        <Image
          src={project.heroImage}
          alt={project.name}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-orange-btn px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
            {project.type}
          </span>
          {project.has3DExperience && (
            <Link
              href={`/3d-experience?project=${project.slug}`}
              className="inline-flex items-center gap-1 rounded-full border border-brand-orange/80 bg-black/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-orange backdrop-blur-md transition-colors hover:bg-brand-orange-btn hover:text-white"
            >
              <Box className="h-3 w-3" aria-hidden="true" />
              3D View
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider",
            isDark ? "text-brand-orange" : "text-brand-orange-ink"
          )}
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{project.locality}</span>
        </div>

        <h3
          className={cn(
            "mt-2.5 font-editorial text-2xl font-medium tracking-tight sm:text-3xl",
            isDark ? "text-white" : "text-brand-black"
          )}
        >
          <Link
            href={`/projects/${project.slug}`}
            className={cn(
              "transition-colors",
              isDark ? "hover:text-brand-orange" : "hover:text-brand-orange-ink"
            )}
          >
            {project.name}
          </Link>
        </h3>

        <p className={cn("mt-2.5 text-sm leading-relaxed", isDark ? "text-slate-light" : "text-slate")}>
          {project.tagline}
        </p>

        <div
          className={cn(
            "mt-5 grid grid-cols-2 gap-4 border-y py-3.5 text-xs",
            isDark ? "border-white/12 text-white/90" : "border-black/10 text-brand-black"
          )}
        >
          <div>
            <span
              className={cn(
                "block text-[10px] uppercase tracking-widest",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              Configurations
            </span>
            <span className="mt-0.5 block font-medium">
              {project.configurations}
            </span>
          </div>
          <div>
            <span
              className={cn(
                "block text-[10px] uppercase tracking-widest",
                isDark ? "text-slate-light" : "text-slate"
              )}
            >
              Area Range
            </span>
            <span className="mt-0.5 block font-medium">
              {project.areaRange}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span
            className={cn(
              "text-[11px] uppercase tracking-wider",
              isDark ? "text-slate-light" : "text-slate"
            )}
          >
            {project.status}
          </span>
          <Link
            href={`/projects/${project.slug}`}
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors",
              isDark ? "text-brand-orange hover:text-white" : "text-brand-black hover:text-brand-orange-ink"
            )}
          >
            <span>Explore Project</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
