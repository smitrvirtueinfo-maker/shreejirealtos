import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Compass, Scale } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Container, Eyebrow, Section } from "@/components/shared/Primitives";
import {
  EditorialReveal,
  ImageClipReveal,
  ParallaxFrame,
} from "@/components/shared/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, architectural philosophy, and Ahmedabad market focus of Shreeji Realtors.",
};

const PILLARS = [
  {
    index: "01",
    title: "Architectural Lens",
    desc: "We evaluate properties beyond square footage—examining daylighting, ventilation, proportion, and urban context.",
    icon: Compass,
  },
  {
    index: "02",
    title: "Fiduciary Transparency",
    desc: "Clear communication on RERA records, title clarity, and realistic market benchmarks without inflated claims.",
    icon: Scale,
  },
  {
    index: "03",
    title: "Long-Term Stewardship",
    desc: "Relationships built over decades across Ahmedabad's evolving residential and commercial corridors.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="01"
        eyebrow="Our Story"
        title={
          <>
            Where Life Finds{" "}
            <span className="italic text-brand-orange">Its Address.</span>
          </>
        }
        description="Shreeji Realtors is a luxury real estate consultancy dedicated to thoughtful residential, commercial, and seller disposition advisory in Ahmedabad, Gujarat."
        breadcrumbs={[{ label: "About Us" }]}
        backgroundImage="/images/residential-sanctuary.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container>
          <PlaceholderNotice
            className="mb-12"
            message="Company founding metrics, verified milestones, and historical transaction figures will be populated from verified company records in Phase 2."
          />

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <EditorialReveal className="lg:col-span-6">
              <SectionHeader
                index="01.A"
                eyebrow="Ahmedabad Roots"
                title="Curated Real Estate Consultancy for Modern Gujarat"
              />
              <p className="mt-6 text-base leading-relaxed text-brand-black">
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
                <PremiumButton href="/team" variant="dark" size="lg">
                  <span>Meet Our Team</span>
                  <ArrowRight className="arrow-r h-4 w-4" aria-hidden="true" />
                </PremiumButton>
                <PremiumButton
                  href="/contact?interest=Asset+Disposition+%2F+Selling"
                  variant="outline-orange"
                  size="lg"
                >
                  <span>Sell With Us</span>
                </PremiumButton>
              </div>
            </EditorialReveal>

            <div className="lg:col-span-6">
              <ImageClipReveal className="overflow-hidden rounded-[4px] border border-black/12 bg-brand-black-soft shadow-[0_24px_60px_-22px_rgba(0,0,0,0.22)]">
                <ParallaxFrame className="aspect-[4/3]">
                  <Image
                    src="/images/residential-sanctuary.jpg"
                    alt="Shreeji Realtors luxury residential interior"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="scale-105 object-cover"
                  />
                </ParallaxFrame>
              </ImageClipReveal>
            </div>
          </div>
        </Container>
      </Section>

      {/* Dark Architectural Pillars Monolith */}
      <Section tone="noir" spacing="editorial" grid grain>
        <Container>
          <Eyebrow index="02" tone="dark" className="mb-8">
            Founding Philosophy
          </Eyebrow>
          <div className="grid divide-y divide-white/12 overflow-hidden rounded-[4px] border border-white/12 bg-surface-charcoal md:grid-cols-3 md:divide-x md:divide-y-0">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group flex flex-col justify-between p-8 transition-colors hover:bg-surface-elevated sm:p-10"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums font-editorial text-4xl font-medium text-ember">
                        {pillar.index}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-white/5 text-brand-orange">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h2 className="mt-8 font-editorial text-3xl font-medium text-white">
                      {pillar.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-light">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
