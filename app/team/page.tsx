import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UserRound, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { Container, Section } from "@/components/shared/Primitives";
import { TEAM_PLACEHOLDERS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the leadership and real estate advisory specialists at Shreeji Realtors, Ahmedabad.",
};

export default function TeamPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="05"
        eyebrow="Leadership & Advisors"
        title={
          <>
            Our Advisory <span className="italic text-brand-orange">Team</span>
          </>
        }
        description="Dedicated residential, commercial, and seller disposition advisors serving clients across Ahmedabad."
        breadcrumbs={[{ label: "Our Team" }]}
        backgroundImage="/images/ahmedabad-courtyard.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container>
          <PlaceholderNotice
            className="mb-10"
            message="Team member names, portraits, and verified biographies are structured as Phase 1 placeholders and will connect to verified staff profiles in Phase 2."
          />

          <div className="grid gap-8 md:grid-cols-3">
            {TEAM_PLACEHOLDERS.map((member, idx) => (
              <article
                key={member.id}
                className="editorial-card hover-lift group flex flex-col overflow-hidden rounded-[4px]"
              >
                <div className="noir-grain arch-grid-dark relative flex aspect-[4/3] items-center justify-center bg-obsidian">
                  <span className="tabular-nums absolute left-5 top-4 font-editorial text-2xl text-ember">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex h-20 w-20 items-center justify-center rounded-[2px] border border-white/15 bg-surface-charcoal text-brand-orange transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:group-hover:scale-100">
                    <UserRound className="h-9 w-9" aria-hidden="true" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange-ink">
                    {member.role}
                  </span>
                  <h2 className="hover-title mt-2 font-editorial text-2xl font-medium text-brand-black">
                    {member.name}
                  </h2>
                  <p className="mt-1.5 text-xs font-medium text-slate">
                    Focus: {member.specialty}
                  </p>
                  <p className="mt-4 flex-1 border-t border-black/10 pt-4 text-sm leading-relaxed text-slate">
                    {member.bio}
                  </p>
                  <Link
                    href="/contact"
                    className="link-arrow mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black transition-colors hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
                  >
                    <span className="link-underline">Schedule Consultation</span>
                    <ArrowRight
                      className="arrow-r h-3.5 w-3.5 text-brand-orange-ink"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
