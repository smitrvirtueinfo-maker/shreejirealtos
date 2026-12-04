import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Box,
  Check,
  Building2,
  Compass,
  ArrowLeft,
  Layers,
} from "lucide-react";
import { MOCK_PROJECTS } from "@/data/mockData";
import { getProjectBySlug } from "@/services/api";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { ProjectGalleryWith3D } from "@/components/projects/ProjectGalleryWith3D";

export function generateStaticParams() {
  return MOCK_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.name,
    description: project.tagline,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <>
      {/* Project Hero */}
      <section className="relative flex min-h-[68vh] items-end bg-brand-black pt-28 pb-16 text-white">
        <Image
          src={project.heroImage}
          alt={project.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/30" />
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Projects</span>
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand-orange-btn px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-white">
              {project.type}
            </span>
            <span className="rounded-full border border-white/30 bg-black/60 px-3.5 py-1 text-[11px] uppercase tracking-widest text-white backdrop-blur-xs">
              {project.status}
            </span>
          </div>

          <h1 className="mt-4 font-editorial text-4xl font-medium tracking-tight text-white sm:text-5xl lg:text-6xl">
            {project.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-6 text-sm text-white/85">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              {project.locality}
            </span>
            <span>{project.configurations}</span>
            <span>{project.areaRange}</span>
          </div>

          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href={`/3d-experience?project=${project.slug}`}
              className="inline-flex items-center gap-2.5 rounded-full bg-brand-orange-btn px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-brand-black transition-colors"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>Explore in 3D</span>
            </Link>
            <a
              href="#project-inquiry"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:border-brand-orange hover:text-brand-orange transition-colors"
            >
              Request Dossier
            </a>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-12"
            message={project.availabilityNote}
          />

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-7">
              {/* Description */}
              <div>
                <h2 className="font-editorial text-3xl font-medium text-brand-black">
                  Development Vision
                </h2>
                <p className="mt-4 text-base leading-relaxed text-brand-black">
                  {project.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  {project.description}
                </p>
              </div>

              {/* Gallery with 3D View on every photo */}
              <ProjectGalleryWith3D project={project} />

              {/* Amenities */}
              <div>
                <h2 className="font-editorial text-3xl font-medium text-brand-black">
                  Amenities &amp; Lifestyle
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.amenities.map((item) => (
                    <li
                      key={item}
                      className="editorial-card flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-brand-black"
                    >
                      <Check className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Floor Plans */}
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                  <h2 className="font-editorial text-3xl font-medium text-brand-black">
                    Illustrative Floor Plans
                  </h2>
                </div>
                <div className="mt-5 space-y-4">
                  {project.floorPlans.map((fp) => (
                    <div
                      key={fp.id}
                      className="editorial-card rounded-2xl p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-editorial text-2xl text-brand-black">
                          {fp.label}
                        </h3>
                        <span className="rounded-full bg-canvas-alt px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-black">
                          {fp.areaSqFt.toLocaleString()} sq.ft.
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-brand-black">{fp.configuration}</p>
                      <p className="mt-1 text-xs text-slate">{fp.notes}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location & Builder */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="editorial-card rounded-2xl p-6">
                  <Compass className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                  <h3 className="mt-3 font-editorial text-2xl text-brand-black">
                    Location Context
                  </h3>
                  <p className="mt-2 text-sm text-brand-black">{project.locality}</p>
                  <p className="mt-2 text-xs text-slate">
                    Interactive map coordinates will connect in Phase 2.
                  </p>
                </div>
                <div className="editorial-card rounded-2xl p-6">
                  <Building2 className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                  <h3 className="mt-3 font-editorial text-2xl text-brand-black">
                    Developer Details
                  </h3>
                  <p className="mt-2 text-sm text-brand-black">{project.builderName}</p>
                  <p className="mt-2 text-xs text-slate">
                    Availability matrix &amp; RERA records sync in Phase 2.
                  </p>
                </div>
              </div>
            </div>

            <aside id="project-inquiry" className="lg:col-span-5">
              <div className="sticky top-24">
                <InquiryForm
                  defaultInterest={
                    project.type === "Commercial"
                      ? "Commercial & Retail"
                      : "Residential Acquisition"
                  }
                  showVisitDate
                  title={`Inquire About ${project.name}`}
                />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
