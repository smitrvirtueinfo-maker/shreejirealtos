import React, { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ContactInquiryWrapper } from "@/components/forms/ContactInquiryWrapper";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with Shreeji Realtors in Ahmedabad for seller property valuations, private residential viewings, commercial leasing, and real estate advisory.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Private Advisory & Seller Desk"
        title="Contact Shreeji Realtors"
        description="Reach our Ahmedabad advisory team for confidential property valuations, exclusive seller mandates, or private acquisition consultations."
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="font-editorial text-3xl font-medium text-brand-black">
                  Shreeji Realtors — South Bopal Office
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  Real estate brokerage and consultancy serving property
                  sellers, buyers, and institutional occupiers across Ahmedabad
                  and surrounding corridors.
                </p>
              </div>

              <div className="space-y-5 border-t border-black/12 pt-6 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-brand-black">Office Address</div>
                    <p className="mt-1 text-slate">
                      FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind
                      Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057,
                      India.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-brand-black">Telephone</div>
                    <p className="mt-1 text-slate">+91 89808 00903</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-brand-black">Email</div>
                    <p className="mt-1 text-slate">info@shreejirealtors.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-brand-black">Office Hours</div>
                    <p className="mt-1 text-slate">
                      Every day, 10:00 AM to 7:00 PM.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="h-[520px] animate-pulse rounded-2xl border border-black/10 bg-white" />
                }
              >
                <ContactInquiryWrapper />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
