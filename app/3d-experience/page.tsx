import React, { Suspense } from "react";
import type { Metadata } from "next";
import { MOCK_PROJECTS } from "@/data/mockData";
import { buildDemoThreeDExperience } from "@/services/api";
import { WalkthroughExperience } from "@/components/experience/WalkthroughExperience";
import { Container, Eyebrow } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import {
  RouteTransitionSurface,
  SuspenseEnterTransition,
  SuspenseExitTransition,
} from "@/components/shared/RouteTransition";

export const metadata: Metadata = {
  title: "3D Residence Walkthrough & 360° Studio",
  description:
    "Explore interactive architectural walkthroughs, daylight and twilight lighting modes, 360-degree panorama stations, and floor-sliced building inventory across curated Ahmedabad developments.",
};

function ExperienceLoadingSkeleton() {
  return (
    <SuspenseExitTransition>
      <div className="h-[580px] w-full animate-pulse rounded-[4px] border border-white/10 bg-brand-black-soft" />
    </SuspenseExitTransition>
  );
}

export default function ThreeDExperiencePage() {
  const defaultProject = MOCK_PROJECTS[0];
  const initialExperience = buildDemoThreeDExperience(defaultProject);

  return (
    <RouteTransitionSurface>
      <section className="noir-grain relative overflow-hidden border-b border-white/10 bg-obsidian pb-12 pt-32 text-white md:pb-16 md:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-brand-orange/14 blur-[140px]"
        />
        <Container className="relative z-10">
          <Eyebrow tone="dark" className="mb-4">
            Spatial Visualization &amp; Walkthrough Studio
          </Eyebrow>
          <SplitTextReveal immediate mode="words">
            <h1 className="text-display-section max-w-4xl text-white">
              Architectural Walkthroughs &amp;{" "}
              <span className="italic text-brand-orange">360° Studies</span>
            </h1>
          </SplitTextReveal>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-light sm:text-base">
            Step inside curated residential volumes across West Ahmedabad. Inspect room proportions,
            toggle daylight to architectural twilight, explore 360° panorama horizons, or slice towers
            by floor before booking your private on-site tour.
          </p>
        </Container>
      </section>

      <section className="bg-obsidian py-12 text-white md:py-16">
        <Container>
          <Suspense fallback={<ExperienceLoadingSkeleton />}>
            <SuspenseEnterTransition>
              <WalkthroughExperience
                initialProjects={MOCK_PROJECTS}
                initialExperience={initialExperience}
              />
            </SuspenseEnterTransition>
          </Suspense>
        </Container>
      </section>
    </RouteTransitionSurface>
  );
}
