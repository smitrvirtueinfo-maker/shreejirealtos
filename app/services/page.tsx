import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Home,
  KeyRound,
  Building2,
  TrendingUp,
  Landmark,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ADVISORY_SERVICES } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Advisory Services",
  description:
    "Comprehensive real estate advisory in Ahmedabad: seller mandates, residential buying, executive renting, commercial spaces, and investment consultation.",
};

const ICON_MAP = {
  Home,
  KeyRound,
  Building2,
  TrendingUp,
  Landmark,
} as const;

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Consultancy Practice"
        title="Advisory Services Tailored to Every Mandate"
        description="From discreet seller representation and private residential acquisitions to corporate leasing, commercial spaces, and real estate investment consultation in Ahmedabad."
        breadcrumbs={[{ label: "Services" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 md:grid-cols-2">
            {ADVISORY_SERVICES.map((service) => {
              const Icon = ICON_MAP[service.iconName];
              const isSeller = service.slug === "exclusive-mandates-selling";
              const contactHref = isSeller
                ? "/contact?interest=Asset+Disposition+%2F+Selling"
                : "/contact";

              return (
                <article
                  key={service.id}
                  id={service.slug}
                  className="editorial-card flex flex-col justify-between rounded-2xl p-8 sm:p-10"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange-ink">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                        {service.subtitle}
                      </span>
                    </div>

                    <h2 className="mt-6 font-editorial text-3xl font-medium text-brand-black">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
                      {service.description}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-black/10 pt-5">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-brand-black"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link
                      href={contactHref}
                      className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-canvas px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black transition-colors hover:border-brand-orange-btn hover:bg-brand-orange-btn hover:text-white"
                    >
                      <span>Consult on {service.title.split(" ")[0]}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
