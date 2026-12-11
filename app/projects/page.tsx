import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { Container, Section } from "@/components/shared/Primitives";
import { getProjects } from "@/services/api";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore flagship residential and commercial development concepts across Ahmedabad with Shreeji Realtors.",
};

async function ProjectsGridLoader() {
  const projects = await getProjects();
  const [leadProject, ...otherProjects] = projects;
  const hasDemo = projects.some((p) => p.isDemoPlaceholder);

  return (
    <>
      <PlaceholderNotice
        className="mb-10"
        title={hasDemo ? "Advisory Notice" : "Verified Projects"}
        message={
          hasDemo
            ? "Projects below are Phase 1 showcase placeholders illustrating project architecture, floor slicing, and floor-plan presentation. Verified developer projects sync automatically when connected to Laravel CRM."
            : "Showing live verified Ahmedabad developments synced from the Shreeji Realtors CRM, complete with interactive 3D Spatial Explorers."
        }
      />
      <div className="space-y-8">
        {leadProject && (
          <ProjectCard project={leadProject} tone="dark" indexLabel="01" />
        )}
        <div className="grid gap-8 md:grid-cols-2">
          {otherProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              tone="light"
              indexLabel={String(idx + 2).padStart(2, "0")}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export default function ProjectsPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="02"
        eyebrow="Landmark Developments"
        title={
          <>
            Curated{" "}
            <span className="italic text-brand-orange">Ahmedabad</span>{" "}
            Projects
          </>
        }
        description="Architectural residential enclaves and Grade-A commercial towers across West Ahmedabad and SG Highway."
        breadcrumbs={[{ label: "Projects" }]}
        backgroundImage="/images/ahmedabad-courtyard.jpg"
      />
      <Section tone="ivory" spacing="compact">
        <Container>
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-[4px] border border-black/10 bg-surface" />
            }
          >
            <ProjectsGridLoader />
          </Suspense>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
