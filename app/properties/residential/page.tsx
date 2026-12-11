import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { Container, Section } from "@/components/shared/Primitives";
import { MOCK_PROPERTIES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Residential Properties",
  description:
    "Penthouses, sky residences, and courtyard villas in Ahmedabad's premier neighborhoods.",
};

export default function ResidentialPropertiesPage() {
  const residential = MOCK_PROPERTIES.filter(
    (p) => p.purpose === "sale" || p.purpose === "rent"
  );

  return (
    <RouteTransitionSurface>
      <PageHero
        index="01.A"
        eyebrow="Residential Portfolio"
        title={
          <>
            Residential{" "}
            <span className="italic text-brand-orange">Sanctuaries</span>
          </>
        }
        description="Sky residences, penthouses, and independent courtyard villas across Ambli–Bopal, Sindhu Bhavan Road, Thaltej, and Science City."
        breadcrumbs={[
          { label: "Properties", href: "/properties" },
          { label: "Residential" },
        ]}
        backgroundImage="/images/residential-sanctuary.jpg"
      />
      <Section tone="ivory" spacing="compact">
        <Container>
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-[4px] border border-black/10 bg-surface" />
            }
          >
            <PropertyExplorer
              initialProperties={residential}
              purposeScope={["sale", "rent"]}
            />
          </Suspense>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
