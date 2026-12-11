import React from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Section } from "@/components/shared/Primitives";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy and data handling principles for Shreeji Realtors.",
};

const PRIVACY_SECTIONS = [
  {
    index: "01",
    title: "Information We Collect",
    body: "When you submit an inquiry or schedule a private consultation on Shreeji Realtors, we collect only the contact details and property preferences you voluntarily provide (such as name, email, phone number, and advisory notes). In Phase 1, form submissions are simulated locally in your browser.",
  },
  {
    index: "02",
    title: "How We Use Information",
    body: "Information shared with Shreeji Realtors is used strictly to respond to property inquiries, coordinate site visits in Ahmedabad, and provide requested real estate advisory services. We do not sell client contact data to third parties.",
  },
  {
    index: "03",
    title: "Local Storage & Favorites",
    body: "Saved property selections are stored locally in your browser's localStorage for convenience during Phase 1 browsing.",
  },
  {
    index: "04",
    title: "Contact Regarding Privacy",
    body: "For privacy inquiries, contact advisory@shreejirealtors.com.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Privacy Policy"
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />
      <Section tone="ivory" spacing="editorial">
        <Container size="narrow">
          <div className="editorial-card rounded-[4px] divide-y divide-black/10 p-7 sm:p-10">
            {PRIVACY_SECTIONS.map((sec) => (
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
