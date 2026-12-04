import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/branding/BrandLogo";

const EXPLORE_LINKS = [
  { href: "/properties", label: "All Properties" },
  { href: "/properties/residential", label: "Residential Portfolio" },
  { href: "/properties/commercial", label: "Commercial Spaces" },
  { href: "/projects", label: "Featured Projects" },
  { href: "/3d-experience", label: "3D Spatial Experience" },
];

const ADVISORY_LINKS = [
  { href: "/services#exclusive-mandates-selling", label: "Sell With Shreeji" },
  { href: "/about", label: "About Shreeji Realtors" },
  { href: "/services", label: "Advisory Services" },
  { href: "/partners", label: "Builder Partners" },
  { href: "/team", label: "Leadership & Team" },
  { href: "/blog", label: "Market Journal" },
];

const LEGAL_LINKS = [
  { href: "/contact", label: "Contact Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-brand-orange bg-brand-black text-white">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" aria-label="Shreeji Realtors Home" className="inline-block">
              <BrandLogo variant="horizontal" tone="light" />
            </Link>
            <p className="mt-5 font-editorial text-xl italic text-brand-orange">
              &ldquo;Where Life Finds Its Address.&rdquo;
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-light">
              Architectural real estate consultancy serving property owners,
              discerning homeowners, investors, and commercial occupiers across
              Ahmedabad, Gujarat.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-white/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>
                  FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind
                  Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057,
                  India.
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>+91 89808 00903</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>info@shreejirealtors.com</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-orange">
              Portfolio
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-light">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-brand-orange">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-orange">
              Sellers &amp; Advisory
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-light">
              {ADVISORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-brand-orange">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <div className="rounded-2xl border border-brand-orange/45 bg-brand-black-soft p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-orange">
                Seller Desk
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-white/80">
                Considering selling or leasing a prime Ahmedabad asset? Request a
                confidential valuation.
              </p>
              <Link
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-orange-btn px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-brand-black"
              >
                <span>List Property</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/15 pt-8 text-xs text-slate-light sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Shreeji Realtors. Ahmedabad, Gujarat.</p>
          <ul className="flex flex-wrap gap-6">
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-brand-orange transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
