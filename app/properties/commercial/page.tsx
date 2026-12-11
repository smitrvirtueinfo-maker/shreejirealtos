import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { Container, Section } from "@/components/shared/Primitives";
import { MOCK_PROPERTIES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Commercial Properties",
  description:
    "Grade-A corporate office floors and flagship retail showrooms along SG Highway and Prahlad Nagar, Ahmedabad.",
};

export default function CommercialPropertiesPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="01.B"
        eyebrow="Commercial Portfolio"
        title={
          <>
            Commercial &amp;{" "}
            <span className="italic text-brand-orange">Corporate Spaces</span>
          </>
        }
        description="Contiguous Grade-A office spaces and high-visibility retail showrooms across Ahmedabad's institutional business corridors."
        breadcrumbs={[
          { label: "Properties", href: "/properties" },
          { label: "Commercial" },
        ]}
        backgroundImage="/images/commercial-tower.jpg"
      />
      <Section tone="ivory" spacing="compact">
        <Container>
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-[4px] border border-black/10 bg-surface" />
            }
          >
            <PropertyExplorer
              initialProperties={MOCK_PROPERTIES}
              lockedPurpose="commercial"
            />
          </Suspense>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
