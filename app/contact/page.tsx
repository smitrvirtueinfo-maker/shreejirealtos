import React, { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { ContactInquiryWrapper } from "@/components/forms/ContactInquiryWrapper";
import { Container, Eyebrow, Section } from "@/components/shared/Primitives";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with Shreeji Realtors in Ahmedabad for seller property valuations, private residential viewings, commercial leasing, and real estate advisory.",
};

export default function ContactPage() {
  return (
    <RouteTransitionSurface>
      <PageHero
        index="07"
        eyebrow="Private Advisory & Seller Desk"
        title={
          <>
            Contact{" "}
            <span className="italic text-brand-orange">Shreeji Realtors</span>
          </>
        }
        description="Reach our Ahmedabad advisory team for confidential property valuations, exclusive seller mandates, or private acquisition consultations."
        breadcrumbs={[{ label: "Contact Us" }]}
        backgroundImage="/images/hero-architecture.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <div>
                <Eyebrow className="mb-3">Ahmedabad Office</Eyebrow>
                <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Shreeji Realtors &mdash; South Bopal Desk
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
                  Real estate brokerage and consultancy serving property
                  sellers, buyers, and institutional occupiers across Ahmedabad
                  and surrounding corridors.
                </p>
              </div>

              <div className="editorial-card rounded-[4px] divide-y divide-black/10 p-6 sm:p-7">
                <div className="flex items-start gap-4 pb-5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black">
                      Office Address
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate">
                      FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind
                      Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057,
                      India.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black">
                      Telephone
                    </div>
                    <a
                      href="tel:+918980800903"
                      className="link-underline mt-1.5 inline-block tabular-nums text-sm font-medium text-brand-black hover:text-brand-orange-ink"
                    >
                      +91 89808 00903
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <Mail
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black">
                      Email
                    </div>
                    <a
                      href="mailto:info@shreejirealtors.com"
                      className="link-underline mt-1.5 inline-block text-sm font-medium text-brand-black hover:text-brand-orange-ink"
                    >
                      info@shreejirealtors.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 pt-5">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black">
                      Office Hours
                    </div>
                    <p className="mt-1.5 text-sm text-slate">
                      Every day, 10:00 AM to 7:00 PM.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="h-[520px] animate-pulse rounded-[4px] border border-black/10 bg-surface" />
                }
              >
                <ContactInquiryWrapper />
              </Suspense>
            </div>
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
