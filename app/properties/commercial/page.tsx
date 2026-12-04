import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PropertyExplorer } from "@/components/property/PropertyExplorer";
import { MOCK_PROPERTIES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Commercial Properties",
  description:
    "Grade-A corporate office floors and flagship retail showrooms along SG Highway and Prahlad Nagar, Ahmedabad.",
};

export default function CommercialPropertiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Commercial Portfolio"
        title="Commercial & Corporate Spaces"
        description="Contiguous Grade-A office spaces and high-visibility retail showrooms across Ahmedabad's institutional business corridors."
        breadcrumbs={[
          { label: "Properties", href: "/properties" },
          { label: "Commercial" },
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
              initialProperties={MOCK_PROPERTIES}
              lockedPurpose="commercial"
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
