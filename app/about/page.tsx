import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Compass, Scale } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, architectural philosophy, and Ahmedabad market focus of Shreeji Realtors.",
};

const PILLARS = [
  {
    title: "Architectural Lens",
    desc: "We evaluate properties beyond square footage—examining daylighting, ventilation, proportion, and urban context.",
    icon: Compass,
  },
  {
    title: "Fiduciary Transparency",
    desc: "Clear communication on RERA records, title clarity, and realistic market benchmarks without inflated claims.",
    icon: Scale,
  },
  {
    title: "Long-Term Stewardship",
    desc: "Relationships built over decades across Ahmedabad's evolving residential and commercial corridors.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="Where Life Finds Its Address."
        description="Shreeji Realtors is a luxury real estate consultancy dedicated to thoughtful residential, commercial, and seller disposition advisory in Ahmedabad, Gujarat."
        breadcrumbs={[{ label: "About Us" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-12"
            message="Company founding metrics, verified milestones, and historical transaction figures will be populated from verified company records in Phase 2."
          />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Ahmedabad Roots"
                title="Curated Real Estate Consultancy for Modern Gujarat"
              />
              <p className="mt-5 text-base leading-relaxed text-brand-black">
                Ahmedabad&rsquo;s built environment bridges centuries of craft
                and contemporary architectural ambition. From tree-lined
                bungalow lanes in Ambli–Bopal and Sindhu Bhavan Road to the
                commercial skyline along SG Highway and the GIFT City corridor,
                choosing or positioning the right address requires both local
                nuance and disciplined analysis.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate sm:text-base">
                Shreeji Realtors partners with property owners, homeowners,
                family offices, NRIs, and corporate occupiers to navigate
                dispositions, acquisitions, and leasing mandates with discretion.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/team"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-black px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-orange-btn"
                >
                  <span>Meet Our Team</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact?interest=Asset+Disposition+%2F+Selling"
                  className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-black transition-colors hover:border-brand-orange"
                >
                  <span>Sell With Us</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.2)]">
                <Image
                  src="/images/residential-sanctuary.jpg"
                  alt="Shreeji Realtors luxury residential interior"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-20 grid gap-6 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="editorial-card rounded-2xl p-8"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 font-editorial text-2xl font-medium text-brand-black">
                    {pillar.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
