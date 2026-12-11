import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { Container, Section } from "@/components/shared/Primitives";
import { MOCK_PROPERTIES, AHMEDABAD_LOCALITIES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Properties Portfolio",
  description:
    "Explore curated residential and commercial properties across Ahmedabad with Shreeji Realtors.",
};

export default function PropertiesPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="01"
        eyebrow="Curated Portfolio"
        title={
          <>
            Properties in{" "}
            <span className="italic text-brand-orange">Ahmedabad</span>
          </>
        }
        description="Filter our Phase 1 demonstration portfolio by locality, configuration, transaction type, and area."
        breadcrumbs={[{ label: "Properties" }]}
        backgroundImage="/images/hero-architecture.jpg"
        aside={
          <div className="rounded-[4px] border border-white/12 bg-surface-charcoal/85 p-5 backdrop-blur-md">
            <div className="grid grid-cols-2 gap-4 text-left">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
                  Showcase Listings
                </div>
                <div className="mt-1 font-editorial text-3xl tabular-nums text-white">
                  {String(MOCK_PROPERTIES.length).padStart(2, "0")}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
                  Micro-Markets
                </div>
                <div className="mt-1 font-editorial text-3xl tabular-nums text-ember">
                  {String(AHMEDABAD_LOCALITIES.length).padStart(2, "0")}
                </div>
              </div>
            </div>
          </div>
        }
      />
      <Section tone="ivory" spacing="compact">
        <Container>
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-[4px] border border-black/10 bg-surface" />
            }
          >
            <PropertyExplorer initialProperties={MOCK_PROPERTIES} />
          </Suspense>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
