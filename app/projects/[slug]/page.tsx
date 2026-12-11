import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Check,
  Building2,
  Compass,
  ArrowLeft,
  Layers,
  ArrowUpRight,
  Box,
} from "lucide-react";
import { MOCK_PROJECTS } from "@/data/mockData";
import { getProjectBySlug } from "@/services/api";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { ProjectSpatialSection } from "@/components/projects/ProjectSpatialSection";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Container, Eyebrow, Hairline, Section } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import {
  RouteTransitionSurface,
  SharedElementTransition,
  SuspenseEnterTransition,
  SuspenseExitTransition,
} from "@/components/shared/RouteTransition";

export function generateStaticParams() {
  return MOCK_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fallback = MOCK_PROJECTS.find((p) => p.slug === slug);
  return {
    title: fallback?.name ?? "Project Dossier",
    description:
      fallback?.tagline ??
      "Explore curated architectural residential and commercial developments in Ahmedabad.",
  };
}

async function ProjectDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <>
      {/* Project Monumental Hero */}
      <section className="noir-grain relative flex min-h-[72vh] items-end overflow-hidden border-b border-white/12 bg-obsidian pt-32 pb-16 text-white">
        <SharedElementTransition name={`project-hero-${project.slug}`}>
          <div className="absolute inset-0">
            <Image
              src={project.heroImage}
              alt={project.name}
              fill
              priority
              unoptimized={project.heroImage.startsWith("http")}
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </SharedElementTransition>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-obsidian/82 via-obsidian/35 to-transparent lg:w-2/3"
        />
        <Container className="relative z-10">
          <Link
            href="/projects"
            transitionTypes={["nav-back"]}
            className="link-arrow inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange transition-colors hover:text-white focus-visible:text-white"
          >
            <ArrowLeft className="arrow-l h-3.5 w-3.5" aria-hidden="true" />
            <span className="link-underline">All Projects</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand-orange-btn px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              {project.type}
            </span>
            <span className="rounded-full border border-white/25 bg-obsidian/65 px-3.5 py-1 text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md">
              {project.status}
            </span>
          </div>

          <SplitTextReveal immediate>
            <h1 className="text-display-hero mt-5 max-w-4xl text-white">
              {project.name}
            </h1>
          </SplitTextReveal>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/85">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              {project.locality}
            </span>
            <span className="text-white/30" aria-hidden="true">/</span>
            <span>{project.configurations}</span>
            <span className="text-white/30" aria-hidden="true">/</span>
            <span className="tabular-nums text-ember">{project.areaRange}</span>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <PremiumButton
              href="#project-inquiry"
              variant="primary-dark"
              size="lg"
              sheen
            >
              <span>Request Dossier</span>
              <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
            </PremiumButton>
            <PremiumButton
              href={`/3d-experience?project=${encodeURIComponent(project.slug)}`}
              variant="outline-dark"
              size="lg"
            >
              <Box className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>3D &amp; 360&deg; Walkthrough</span>
            </PremiumButton>
          </div>
        </Container>
      </section>

      {/* Body */}
      <Section tone="ivory" spacing="editorial">
        <Container className="space-y-12">
          <PlaceholderNotice message={project.availabilityNote} />

          {/* Interactive 3D Building, Floor Slicing & Unit Availability Explorer */}
          <ProjectSpatialSection project={project} />

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-7">
              {/* Description */}
              <div className="editorial-card rounded-[4px] p-7 sm:p-9">
                <Eyebrow index="01" className="mb-3">
                  Architectural Narrative
                </Eyebrow>
                <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Development Vision
                </h2>
                <p className="mt-4 font-editorial text-xl leading-relaxed text-brand-black">
                  {project.tagline}
                </p>
                <Hairline className="my-5" />
                <p className="text-sm leading-7 text-slate sm:text-base">
                  {project.description}
                </p>
              </div>

              {/* Architectural Photo Gallery */}
              <ProjectGallery project={project} />

              {/* Amenities */}
              <div className="editorial-card rounded-[4px] p-7 sm:p-9">
                <Eyebrow index="03" className="mb-3">
                  Resident Experience
                </Eyebrow>
                <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Amenities &amp; Lifestyle
                </h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {project.amenities.map((item) => (
                    <li
                      key={item}
                      className="hover-surface flex items-center gap-3 rounded-[2px] border border-black/10 bg-canvas/55 px-4 py-3.5 text-sm font-medium text-brand-black"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-brand-orange-ink"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Floor Plans */}
              <div className="editorial-card rounded-[4px] p-7 sm:p-9">
                <div className="flex items-center gap-2.5 text-brand-orange-ink">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                    04 / Spatial Layouts
                  </span>
                </div>
                <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Illustrative Floor Plans
                </h2>
                <div className="mt-6 space-y-4">
                  {project.floorPlans.map((fp) => (
                    <div
                      key={fp.id}
                      className="hover-surface rounded-[4px] border border-black/12 bg-canvas/55 p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
                        <h3 className="font-editorial text-2xl text-brand-black">
                          {fp.label}
                        </h3>
                        <span className="tabular-nums rounded-[2px] bg-brand-black px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                          {fp.areaSqFt.toLocaleString()} sq.ft.
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-medium text-brand-black">
                        {fp.configuration}
                      </p>
                      <p className="mt-1.5 text-xs text-slate">{fp.notes}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location & Builder */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="editorial-card hover-lift rounded-[4px] p-7">
                  <Compass className="h-6 w-6 text-brand-orange-ink" aria-hidden="true" />
                  <h3 className="mt-4 font-editorial text-2xl text-brand-black">
                    Location Context
                  </h3>
                  <p className="mt-2 text-sm font-medium text-brand-black">
                    {project.locality}
                  </p>
                  <p className="mt-2 text-xs text-slate">
                    {project.isDemoPlaceholder
                      ? "Interactive map coordinates will connect in Phase 2."
                      : "Verified micro-market precinct in Ahmedabad."}
                  </p>
                </div>
                <div className="editorial-card-dark hover-lift relative overflow-hidden rounded-[4px] p-7 text-white">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
                  />
                  <Building2 className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                  <h3 className="mt-4 font-editorial text-2xl text-white">
                    Developer Details
                  </h3>
                  <p className="mt-2 text-sm font-medium text-white/90">
                    {project.builderName}
                  </p>
                  <p className="mt-2 text-xs text-slate-light">
                    {project.reraNumber
                      ? `RERA: ${project.reraNumber}`
                      : "Availability matrix & RERA records sync in Phase 2."}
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
        </Container>
      </Section>
    </>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RouteTransitionSurface>
      <Suspense
        fallback={
          <SuspenseExitTransition>
            <div className="min-h-screen bg-canvas">
              <div className="h-[72vh] bg-obsidian" />
              <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12">
                <div className="h-[460px] animate-pulse rounded-[4px] border border-black/10 bg-surface" />
              </div>
            </div>
          </SuspenseExitTransition>
        }
      >
        <SuspenseEnterTransition>
          <ProjectDetailLoader params={params} />
        </SuspenseEnterTransition>
      </Suspense>
    </RouteTransitionSurface>
  );
}
