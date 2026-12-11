import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/branding/BrandLogo";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Hairline } from "@/components/shared/Primitives";
import { ReduceEffectsToggle } from "@/components/shared/ReduceEffectsToggle";

const EXPLORE_LINKS = [
  { href: "/properties", label: "All Properties" },
  { href: "/properties/residential", label: "Residential Portfolio" },
  { href: "/properties/commercial", label: "Commercial Spaces" },
  { href: "/projects", label: "Featured Projects" },
  { href: "/3d-experience", label: "3D & 360° Walkthrough Studio" },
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
    <footer className="noir-grain relative overflow-hidden border-t border-brand-orange/45 bg-obsidian text-white">
      <div
        aria-hidden="true"
        className="arch-grid-dark pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-brand-orange/12 blur-[150px]"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 pt-16 pb-12 sm:px-8 lg:px-12 lg:pt-24">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Identity & Address */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" aria-label="Shreeji Realtors Home" className="inline-block">
              <BrandLogo variant="horizontal" tone="light" />
            </Link>
            <p className="mt-6 font-editorial text-2xl italic tracking-tight text-ember">
              &ldquo;Where Life Finds Its Address.&rdquo;
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-light">
              Architectural real estate consultancy serving property owners,
              discerning homeowners, investors, and commercial occupiers across
              Ahmedabad, Gujarat.
            </p>

            <div className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm text-white/85">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <span className="leading-relaxed">
                  FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind
                  Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057,
                  India.
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <a
                  href="tel:+918980800903"
                  className="link-underline inline-flex min-h-11 items-center tabular-nums hover:text-brand-orange sm:min-h-0"
                >
                  +91 89808 00903
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <a
                  href="mailto:info@shreejirealtors.com"
                  className="link-underline inline-flex min-h-11 items-center hover:text-brand-orange sm:min-h-0"
                >
                  info@shreejirealtors.com
                </a>
              </div>
            </div>
          </div>

          {/* Portfolio Links */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
              Portfolio
            </h2>
            <ul className="mt-4 space-y-0.5 text-sm text-slate-light sm:mt-5 sm:space-y-3">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline inline-flex min-h-11 items-center hover:text-white focus-visible:text-white sm:min-h-0"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sellers & Advisory Links */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
              Sellers &amp; Advisory
            </h2>
            <ul className="mt-4 space-y-0.5 text-sm text-slate-light sm:mt-5 sm:space-y-3">
              {ADVISORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline inline-flex min-h-11 items-center hover:text-white focus-visible:text-white sm:min-h-0"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Seller Desk Dossier Card */}
          <div className="sm:col-span-2 lg:col-span-2">
            <div className="hover-surface-dark relative overflow-hidden rounded-[4px] border border-white/14 bg-surface-charcoal p-5">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
              />
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                Seller Desk
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-slate-light">
                Considering selling or leasing a prime Ahmedabad asset? Request a
                confidential valuation.
              </p>
              <PremiumButton
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                variant="primary-dark"
                size="sm"
                sheen
                className="mt-5 w-full"
              >
                <span>List Property</span>
                <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
              </PremiumButton>
            </div>
          </div>
        </div>

        <Hairline tone="dark" className="mt-14" />

        <div className="mt-8 flex flex-col gap-4 text-xs text-slate-light sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>&copy; 2026 Shreeji Realtors. Ahmedabad, Gujarat.</p>
            <span className="hidden text-white/25 sm:inline" aria-hidden="true">
              /
            </span>
            <span className="tabular-nums text-[11px] uppercase tracking-[0.18em] text-white/50">
              23.0225&deg; N, 72.5714&deg; E
            </span>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <ReduceEffectsToggle variant="labeled" tone="dark" className="min-h-9 px-3 py-1.5 text-[10px]" />
            </li>
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="link-underline inline-flex min-h-11 items-center hover:text-white focus-visible:text-white sm:min-h-0"
                >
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
