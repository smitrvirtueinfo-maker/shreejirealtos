import React from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Section } from "@/components/shared/Primitives";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use and Phase 1 demonstration disclaimers for Shreeji Realtors.",
};

const TERMS_SECTIONS = [
  {
    index: "01",
    title: "Phase 1 Frontend Demonstration Notice",
    body: "This website is Phase 1 of the Shreeji Realtors digital platform. All sample listings, floor-plan dimensions, developer slots, and testimonial placeholders are provided solely for architectural UI and workflow demonstration and do not constitute an offer, solicitation, or representation of live available inventory.",
  },
  {
    index: "02",
    title: "RERA & Official Documentation",
    body: "Formal property specifications, pricing schedules, and GUJRERA registration details are verified directly during live advisory engagements and will synchronize from backend records in Phase 2.",
  },
  {
    index: "03",
    title: "Intellectual Property",
    body: "The Shreeji Realtors brand mark, monogram, typography system, and original editorial content are proprietary to Shreeji Realtors.",
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Terms & Conditions"
        breadcrumbs={[{ label: "Terms & Conditions" }]}
      />
      <Section tone="ivory" spacing="editorial">
        <Container size="narrow">
          <div className="editorial-card rounded-[4px] divide-y divide-black/10 p-7 sm:p-10">
            {TERMS_SECTIONS.map((sec) => (
              <div key={sec.index} className="py-7 first:pt-0 last:pb-0">
                <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange-ink">
                  {sec.index}
                </span>
                <h2 className="mt-1.5 font-editorial text-2xl font-medium text-brand-black sm:text-3xl">
                  {sec.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate sm:text-base">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
