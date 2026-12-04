import React from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use and Phase 1 demonstration disclaimers for Shreeji Realtors.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Terms & Conditions"
        breadcrumbs={[{ label: "Terms & Conditions" }]}
      />
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-3xl space-y-8 px-5 text-sm leading-relaxed text-brand-black/85 sm:px-8">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              1. Phase 1 Frontend Demonstration Notice
            </h2>
            <p className="mt-2">
              This website is Phase 1 of the Shreeji Realtors digital platform.
              All sample listings, floor-plan dimensions, developer slots, and
              testimonial placeholders are provided solely for architectural UI
              and workflow demonstration and do not constitute an offer,
              solicitation, or representation of live available inventory.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              2. RERA &amp; Official Documentation
            </h2>
            <p className="mt-2">
              Formal property specifications, pricing schedules, and GUJRERA
              registration details are verified directly during live advisory
              engagements and will synchronize from backend records in Phase 2.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              3. Intellectual Property
            </h2>
            <p className="mt-2">
              The Shreeji Realtors brand mark, monogram, typography system, and
              original editorial content are proprietary to Shreeji Realtors.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
