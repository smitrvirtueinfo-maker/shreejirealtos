import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UserRound, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { TEAM_PLACEHOLDERS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the leadership and real estate advisory specialists at Shreeji Realtors, Ahmedabad.",
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Leadership & Advisors"
        title="Our Team"
        description="Dedicated residential, commercial, and seller disposition advisors serving clients across Ahmedabad."
        breadcrumbs={[{ label: "Our Team" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <PlaceholderNotice
            className="mb-10"
            message="Team member names, portraits, and verified biographies are structured as Phase 1 placeholders and will connect to verified staff profiles in Phase 2."
          />

          <div className="grid gap-8 md:grid-cols-3">
            {TEAM_PLACEHOLDERS.map((member) => (
              <article
                key={member.id}
                className="editorial-card flex flex-col rounded-2xl p-8"
              >
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-black/15 bg-canvas">
                  <UserRound className="h-14 w-14 text-brand-orange/75" aria-hidden="true" />
                </div>
                <span className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                  {member.role}
                </span>
                <h2 className="mt-2 font-editorial text-2xl font-medium text-brand-black">
                  {member.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate">
                  Focus: {member.specialty}
                </p>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate">
                  {member.bio}
                </p>
                <Link
                  href="/contact"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black hover:text-brand-orange-ink"
                >
                  <span>Schedule Consultation</span>
                  <ArrowRight className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
