import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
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
    <>
      <PageHero
        eyebrow="Residential Portfolio"
        title="Residential Sanctuaries"
        description="Sky residences, penthouses, and independent courtyard villas across Ambli–Bopal, Sindhu Bhavan Road, Thaltej, and Science City."
        breadcrumbs={[
          { label: "Properties", href: "/properties" },
          { label: "Residential" },
        ]}
      />
      <section className="bg-canvas py-14 md:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-black/10 bg-white" />
            }
          >
            <PropertyExplorer
              initialProperties={residential}
              purposeScope={["sale", "rent"]}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
