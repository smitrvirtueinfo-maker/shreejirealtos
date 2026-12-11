import React from "react";
import type { Metadata } from "next";
import { Building2, ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Container, Section } from "@/components/shared/Primitives";
import { PARTNER_PLACEHOLDERS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Our Partners",
  description:
    "Developer alliances and institutional real estate partnerships of Shreeji Realtors in Ahmedabad.",
};

export default function PartnersPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="04"
        eyebrow="Developer Alliances"
        title={
          <>
            Our Builder &amp;{" "}
            <span className="italic text-brand-orange">
              Institutional Partners
            </span>
          </>
        }
        description="A curated framework reserved for verified Ahmedabad developers, architectural studios, and institutional collaborators."
        breadcrumbs={[{ label: "Our Partners" }]}
        backgroundImage="/images/commercial-tower.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container>
          <PlaceholderNotice
            className="mb-10"
            message="Builder partnerships are never fabricated in Phase 1. Verified developer logos, RERA portfolios, and alliance details will populate from the Laravel backend in Phase 2."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_PLACEHOLDERS.map((partner, idx) => (
              <div
                key={partner.id}
                className="editorial-card hover-lift group flex flex-col justify-between rounded-[4px] border-dashed border-black/22 p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-black/10 pb-4">
                    <span className="tabular-nums font-editorial text-2xl font-medium text-brand-orange-ink">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="hover-icon-box flex h-10 w-10 items-center justify-center rounded-[2px] border border-black/14 bg-canvas text-slate grayscale transition-[filter,color] duration-300 group-hover:text-brand-orange-ink group-hover:grayscale-0">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <span className="mt-5 inline-block rounded-full bg-canvas-alt px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    Phase 1 Placeholder
                  </span>
                  <h2 className="hover-title mt-4 font-editorial text-3xl font-medium text-brand-black">
                    {partner.name}
                  </h2>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
                    {partner.category}
                  </p>
                </div>
                <p className="mt-6 border-t border-black/10 pt-4 text-xs leading-relaxed text-slate">
                  {partner.note}
                </p>
              </div>
            ))}
          </div>

          <div className="editorial-card-dark hover-surface-dark relative mt-14 flex flex-col gap-6 overflow-hidden rounded-[4px] p-8 text-white sm:p-12 md:flex-row md:items-center md:justify-between">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
            />
            <div>
              <h2 className="font-editorial text-3xl font-medium text-white sm:text-4xl">
                Interested in a Strategic Development Alliance?
              </h2>
              <p className="mt-2 text-sm text-slate-light">
                Connect with our advisory desk to discuss project mandates and
                representation.
              </p>
            </div>
            <PremiumButton
              href="/contact"
              variant="primary-dark"
              size="lg"
              sheen
              className="self-start md:self-auto"
            >
              <span>Partner With Us</span>
              <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
            </PremiumButton>
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
