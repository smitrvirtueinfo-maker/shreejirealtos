import React from "react";
import type { Metadata } from "next";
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
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Container, Section } from "@/components/shared/Primitives";
import { ADVISORY_SERVICES } from "@/data/mockData";
import { cn } from "@/lib/utils";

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
    <RouteTransitionSurface>
      <PageHero
        index="03"
        eyebrow="Consultancy Practice"
        title={
          <>
            Advisory Services Tailored to{" "}
            <span className="italic text-brand-orange">Every Mandate</span>
          </>
        }
        description="From discreet seller representation and private residential acquisitions to corporate leasing, commercial spaces, and real estate investment consultation in Ahmedabad."
        breadcrumbs={[{ label: "Services" }]}
        backgroundImage="/images/commercial-tower.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container>
          <div className="space-y-6">
            {ADVISORY_SERVICES.map((service, idx) => {
              const Icon = ICON_MAP[service.iconName];
              const isSeller = service.slug === "exclusive-mandates-selling";
              const contactHref = isSeller
                ? "/contact?interest=Asset+Disposition+%2F+Selling"
                : "/contact";

              return (
                <article
                  key={service.id}
                  id={service.slug}
                  className={cn(
                    "hover-lift group relative overflow-hidden rounded-[4px] p-7 sm:p-10",
                    isSeller
                      ? "editorial-card-dark text-white"
                      : "editorial-card text-brand-black"
                  )}
                >
                  {isSeller && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
                    />
                  )}
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                    <div className="lg:col-span-5">
                      <div className="flex items-center justify-between gap-4">
                        <span
                          className={cn(
                            "tabular-nums font-editorial text-4xl font-medium leading-none",
                            isSeller ? "text-ember" : "text-brand-orange-ink"
                          )}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div
                          className={cn(
                            "hover-icon-box flex h-11 w-11 items-center justify-center rounded-[2px] border",
                            isSeller
                              ? "border-white/16 bg-white/6 text-brand-orange"
                              : "border-black/14 bg-canvas text-brand-orange-ink"
                          )}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      </div>

                      <p
                        className={cn(
                          "mt-6 text-[10px] font-semibold uppercase tracking-[0.22em]",
                          isSeller ? "text-brand-orange" : "text-brand-orange-ink"
                        )}
                      >
                        {service.subtitle}
                      </p>

                      <h2
                        className={cn(
                          "mt-2 font-editorial text-3xl font-medium sm:text-4xl",
                          isSeller ? "hover-title-dark text-white" : "hover-title text-brand-black"
                        )}
                      >
                        {service.title}
                      </h2>
                    </div>

                    <div
                      className={cn(
                        "lg:col-span-7 lg:border-l lg:pl-10",
                        isSeller ? "border-white/12" : "border-black/12"
                      )}
                    >
                      <p
                        className={cn(
                          "text-sm leading-relaxed sm:text-base",
                          isSeller ? "text-slate-light" : "text-slate"
                        )}
                      >
                        {service.description}
                      </p>

                      <ul
                        className={cn(
                          "mt-6 grid gap-3 border-t pt-6 sm:grid-cols-2",
                          isSeller ? "border-white/12" : "border-black/10"
                        )}
                      >
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className={cn(
                              "flex items-start gap-2.5 text-sm",
                              isSeller ? "text-white/90" : "text-brand-black"
                            )}
                          >
                            <Check
                              className={cn(
                                "mt-0.5 h-4 w-4 shrink-0",
                                isSeller ? "text-brand-orange" : "text-brand-orange-ink"
                              )}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-8">
                        <PremiumButton
                          href={contactHref}
                          variant={isSeller ? "primary-dark" : "outline-orange"}
                          size="md"
                          sheen={isSeller}
                        >
                          <span>Consult on {service.title.split(" ")[0]}</span>
                          <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
                        </PremiumButton>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
