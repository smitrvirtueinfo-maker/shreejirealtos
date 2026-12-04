import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { MOCK_PROPERTIES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Properties Portfolio",
  description:
    "Explore curated residential and commercial properties across Ahmedabad with Shreeji Realtors.",
};

export default function PropertiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Curated Portfolio"
        title="Properties in Ahmedabad"
        description="Filter our Phase 1 demonstration portfolio by locality, configuration, transaction type, and area."
        breadcrumbs={[{ label: "Properties" }]}
      />
      <section className="bg-canvas py-14 md:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-black/10 bg-white" />
            }
          >
            <PropertyExplorer initialProperties={MOCK_PROPERTIES} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
