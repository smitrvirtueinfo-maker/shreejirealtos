import React from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy and data handling principles for Shreeji Realtors.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal & Compliance"
        title="Privacy Policy"
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-3xl space-y-8 px-5 text-sm leading-relaxed text-brand-black/85 sm:px-8">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit an inquiry or schedule a private consultation on
              Shreeji Realtors, we collect only the contact details and property
              preferences you voluntarily provide (such as name, email, phone
              number, and advisory notes). In Phase 1, form submissions are
              simulated locally in your browser.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              2. How We Use Information
            </h2>
            <p className="mt-2">
              Information shared with Shreeji Realtors is used strictly to
              respond to property inquiries, coordinate site visits in
              Ahmedabad, and provide requested real estate advisory services. We
              do not sell client contact data to third parties.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              3. Local Storage &amp; Favorites
            </h2>
            <p className="mt-2">
              Saved property selections are stored locally in your browser&rsquo;s{" "}
              <code>localStorage</code> for convenience during Phase 1 browsing.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-medium text-brand-black">
              4. Contact Regarding Privacy
            </h2>
            <p className="mt-2">
              For privacy inquiries, contact{" "}
              <span className="font-medium text-brand-black">advisory@shreejirealtors.com</span>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
