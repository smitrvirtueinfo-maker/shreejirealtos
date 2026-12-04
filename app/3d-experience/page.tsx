import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ThreeDExperienceSuite } from "@/components/3d/ThreeDExperienceSuite";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";

export const metadata: Metadata = {
  title: "3D Spatial Experience",
  description:
    "Explore interactive 3D architectural buildings, floor-by-floor availability, apartment interiors, and 360-degree virtual tours.",
};

export default function ThreeDExperiencePage() {
  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Immersive Spatial Visualization"
        title="3D Architectural Experience"
        description="Inspect building massing, select individual floors and units with live availability, tour apartment interiors, and navigate 360-degree panoramas."
        breadcrumbs={[{ label: "3D Experience" }]}
      />
      <section className="bg-canvas py-12 md:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-8"
            message="When developer-provided GLB/GLTF CAD assets are not yet uploaded, an interactive demonstration architectural massing model connected to live unit availability is displayed."
          />
          <Suspense
            fallback={
              <div className="h-[520px] animate-pulse rounded-2xl border border-black/10 bg-white" />
            }
          >
            <ThreeDExperienceSuite />
          </Suspense>
        </div>
      </section>
    </>
  );
}
