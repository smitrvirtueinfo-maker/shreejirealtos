import React from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { MOCK_PROJECTS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore flagship residential and commercial development concepts across Ahmedabad with Shreeji Realtors.",
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Landmark Developments"
        title="Curated Ahmedabad Projects"
        description="Architectural residential enclaves and Grade-A commercial towers across West Ahmedabad and SG Highway."
        breadcrumbs={[{ label: "Projects" }]}
      />
      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-10"
            message="Projects below are Phase 1 showcase placeholders illustrating project architecture, floor-plan presentation, and 3D experience linking. Verified developer projects sync in Phase 2."
          />
          <div className="grid gap-8 lg:grid-cols-3">
            {MOCK_PROJECTS.map((project) => (
              <ProjectCard key={project.id} project={project} tone="light" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
