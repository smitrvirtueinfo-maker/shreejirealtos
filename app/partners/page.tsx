import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Building2, ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PARTNER_PLACEHOLDERS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Our Partners",
  description:
    "Developer alliances and institutional real estate partnerships of Shreeji Realtors in Ahmedabad.",
};

export default function PartnersPage() {
  return (
    <>
      <PageHero
        eyebrow="Developer Alliances"
        title="Our Builder & Institutional Partners"
        description="A curated framework reserved for verified Ahmedabad developers, architectural studios, and institutional collaborators."
        breadcrumbs={[{ label: "Our Partners" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-10"
            message="Builder partnerships are never fabricated in Phase 1. Verified developer logos, RERA portfolios, and alliance details will populate from the Laravel backend in Phase 2."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            {PARTNER_PLACEHOLDERS.map((partner) => (
              <div
                key={partner.id}
                className="editorial-card rounded-2xl border-dashed p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange-ink">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-canvas-alt px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    Phase 1 Placeholder
                  </span>
                </div>
                <h2 className="mt-5 font-editorial text-3xl font-medium text-brand-black">
                  {partner.name}
                </h2>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate">
                  {partner.category}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate">
                  {partner.note}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-6 rounded-2xl border border-brand-orange/35 bg-brand-black p-8 text-white sm:p-12 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-editorial text-3xl font-medium text-white">
                Interested in a Strategic Development Alliance?
              </h2>
              <p className="mt-2 text-sm text-slate-light">
                Connect with our advisory desk to discuss project mandates and
                representation.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 self-start rounded-full bg-brand-orange-btn px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-brand-black md:self-auto"
            >
              <span>Partner With Us</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
