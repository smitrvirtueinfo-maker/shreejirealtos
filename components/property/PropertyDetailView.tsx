"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Heart,
  Check,
  Building2,
  Compass,
  Layers,
  ChevronRight,
  Share2,
  Maximize2,
  BedDouble,
  BadgeCheck,
  Sparkles,
  ExternalLink,
  PhoneCall,
  ArrowUpRight,
} from "lucide-react";
import type { Property } from "@/types/real-estate";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Eyebrow, Hairline } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import { cn } from "@/lib/utils";

interface PropertyDetailViewProps {
  property: Property;
  relatedProperties: Property[];
}

export function PropertyDetailView({
  property,
  relatedProperties,
}: PropertyDetailViewProps) {
  const [activeFloorPlan, setActiveFloorPlan] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(property.id);

  const purposeLabel =
    property.purpose === "commercial"
      ? "Commercial Asset"
      : property.purpose === "rent"
      ? "Executive Lease"
      : "Private Acquisition";

  const priceLabel =
    property.purpose === "rent" ? "Monthly Lease" : "Indicative Valuation";

  const effectiveSpecifications =
    property.specifications.length > 0
      ? property.specifications
      : [
          { label: "Asset Class", value: property.category },
          { label: "Configuration", value: property.bhk },
          { label: "Super Built-up Area", value: property.areaDisplay },
          { label: "Possession Status", value: property.availability },
          { label: "Micro-Market", value: `${property.locality}, ${property.city}` },
          { label: "Transaction Type", value: purposeLabel },
        ];

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${property.title} | Shreeji Realtors`,
          text: `${property.title} in ${property.locality}, ${property.city} — ${property.priceDisplay}`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2400);
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  const mapsQuery = encodeURIComponent(
    `${property.locality}, ${property.city}, Gujarat`
  );

  return (
    <div className="bg-canvas">
      {/* Dark Architectural Noir Dossier Header */}
      <section className="noir-grain relative overflow-hidden border-b border-white/12 bg-obsidian pt-28 pb-14 text-white md:pt-36 md:pb-16">
        <div
          aria-hidden="true"
          className="arch-grid-dark pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-orange/14 blur-[140px]"
        />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          {/* Breadcrumb & Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-light"
            >
              <Link
                href="/properties"
                transitionTypes={["nav-back"]}
                className="link-underline uppercase tracking-[0.2em] hover:text-white"
              >
                Properties
              </Link>
              <ChevronRight className="h-3 w-3 text-brand-orange" aria-hidden="true" />
              <Link
                href={
                  property.purpose === "commercial"
                    ? "/properties/commercial"
                    : "/properties/residential"
                }
                transitionTypes={["nav-back"]}
                className="link-underline uppercase tracking-[0.2em] hover:text-white"
              >
                {property.purpose === "commercial" ? "Commercial" : "Residential"}
              </Link>
              <ChevronRight className="h-3 w-3 text-brand-orange" aria-hidden="true" />
              <span className="max-w-[220px] truncate font-semibold text-white sm:max-w-xs">
                {property.title}
              </span>
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleShare}
                className="chip-interactive touch-target-44 inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-white/20 bg-white/5 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:border-brand-orange hover:text-brand-orange"
              >
                <Share2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                <span>{copiedLink ? "Link Copied" : "Share"}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(property.id)}
                aria-pressed={favored}
                className={cn(
                  "chip-interactive touch-target-44 inline-flex h-9 items-center gap-1.5 rounded-[2px] border px-4 text-[11px] font-semibold uppercase tracking-[0.16em]",
                  favored
                    ? "border-brand-orange bg-brand-orange-btn text-white"
                    : "border-white/20 bg-white/5 text-white hover:border-brand-orange hover:text-brand-orange"
                )}
              >
                <Heart className={cn("h-3.5 w-3.5", favored && "fill-current")} aria-hidden="true" />
                <span>{favored ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>

          {/* Architectural Header & Valuation Block */}
          <header className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em]">
                {property.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-semibold text-white">
                    <Sparkles className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                    Featured
                  </span>
                )}
                <span className="rounded-full bg-brand-orange-btn px-3 py-1 font-semibold text-white">
                  {property.category}
                </span>
                <span className="rounded-full border border-white/20 bg-surface-charcoal px-3 py-1 font-semibold text-white/90">
                  {property.availability}
                </span>
              </div>

              <SplitTextReveal immediate>
                <h1 className="text-display-hero mt-5 text-white">
                  {property.title}
                </h1>
              </SplitTextReveal>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-light">
                <span className="inline-flex items-center gap-2 font-medium text-white">
                  <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  {property.locality}, {property.city}
                </span>
                {property.builderPlaceholder.reraPlaceholder && (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-light">
                    <BadgeCheck className="h-4 w-4 text-ember" aria-hidden="true" />
                    {property.builderPlaceholder.reraPlaceholder}
                  </span>
                )}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[4px] border border-white/14 bg-surface-charcoal px-6 py-5 lg:min-w-[300px] lg:text-right">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
              />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-light">
                {priceLabel}
              </span>
              <div className="mt-1.5 font-editorial text-2xl font-medium tabular-nums tracking-tight text-white sm:text-3xl">
                {property.priceDisplay}
              </div>
              <div className="mt-1.5 tabular-nums text-xs font-medium text-ember">
                {property.areaDisplay} &bull; {purposeLabel}
              </div>
            </div>
          </header>
        </div>
      </section>

      {/* Main Dossier Body */}
      <div className="mx-auto max-w-[1360px] px-5 pt-10 pb-24 sm:px-8 lg:px-12">
        {property.isDemoPlaceholder && (
          <PlaceholderNotice
            className="mb-8"
            message="This property detail page uses Phase 1 demonstration data. Verified unit pricing, GUJRERA numbers, and live availability will sync in Phase 2."
          />
        )}

        {/* Bento Gallery + Lightbox */}
        <PropertyGallery
          slug={property.slug}
          title={property.title}
          images={property.gallery}
          heroImage={property.heroImage}
        />

        {/* Key Snapshot Hairline Grid */}
        <section
          aria-label="Property highlights"
          className="mt-8 grid grid-cols-2 divide-x divide-y divide-black/10 overflow-hidden rounded-[4px] border border-black/12 bg-surface sm:grid-cols-4 sm:divide-y-0"
        >
          <div className="px-5 py-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate">
              <BedDouble className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span>Configuration</span>
            </div>
            <p className="mt-2 font-editorial text-2xl font-medium text-brand-black">
              {property.bhk || property.category}
            </p>
          </div>

          <div className="px-5 py-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate">
              <Maximize2 className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span>Built-Up Area</span>
            </div>
            <p className="mt-2 font-editorial text-2xl font-medium tabular-nums text-brand-black">
              {property.areaDisplay}
            </p>
          </div>

          <div className="px-5 py-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate">
              <BadgeCheck className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span>Status</span>
            </div>
            <p className="mt-2 font-editorial text-xl font-medium text-brand-black">
              {property.availability}
            </p>
          </div>

          <div className="px-5 py-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate">
              <Building2 className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span>Asset Category</span>
            </div>
            <p className="mt-2 font-editorial text-2xl font-medium text-brand-black">
              {property.category}
            </p>
          </div>
        </section>

        {/* Main Content + Sticky Inquiry Sidebar */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-10 lg:col-span-7 xl:col-span-8">
            {/* Overview & Description */}
            <section className="editorial-card rounded-[4px] p-7 sm:p-9">
              <Eyebrow index="01" className="mb-3">
                Property Dossier
              </Eyebrow>
              <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                Architectural Overview
              </h2>
              {property.summary && (
                <p className="mt-5 font-editorial text-xl leading-relaxed text-brand-black">
                  {property.summary}
                </p>
              )}
              <Hairline className="my-5" />
              <p className="text-sm leading-7 text-slate sm:text-base">
                {property.description ||
                  `${property.title} is a curated ${property.category.toLowerCase()} offering situated in ${property.locality}, ${property.city}. Contact our advisory desk for complete floor plans, specification sheets, and private inspection availability.`}
              </p>
            </section>

            {/* Specifications */}
            <section className="editorial-card rounded-[4px] p-7 sm:p-9">
              <Eyebrow index="02" className="mb-3">
                Technical Profile
              </Eyebrow>
              <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                Key Specifications
              </h2>
              <dl className="mt-6 divide-y divide-black/10 border-y border-black/10">
                {effectiveSpecifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid gap-1 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate sm:col-span-5">
                      {spec.label}
                    </dt>
                    <dd className="tabular-nums text-sm font-medium text-brand-black sm:col-span-7 sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <section className="editorial-card rounded-[4px] p-7 sm:p-9">
                <Eyebrow index="03" className="mb-3">
                  Lifestyle &amp; Infrastructure
                </Eyebrow>
                <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Curated Amenities
                </h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {property.amenities.map((item) => (
                    <li
                      key={item}
                      className="hover-surface flex items-center gap-3 rounded-[2px] border border-black/10 bg-canvas/55 px-4 py-3.5 text-sm font-medium text-brand-black"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-brand-orange/15 text-brand-orange-ink">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Floor Plans */}
            {property.floorPlans.length > 0 && (
              <section className="editorial-card rounded-[4px] p-7 sm:p-9">
                <div className="flex items-center gap-2.5 text-brand-orange-ink">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                    04 / Spatial Configurations
                  </span>
                </div>
                <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Floor Plans (Illustrative)
                </h2>
                <div className="mt-6 flex flex-wrap gap-2">
                  {property.floorPlans.map((fp, idx) => (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() => setActiveFloorPlan(idx)}
                      className={cn(
                        "chip-interactive min-h-10 rounded-[2px] border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]",
                        activeFloorPlan === idx
                          ? "border-brand-black bg-brand-black text-white"
                          : "border-black/16 bg-canvas text-brand-black hover:text-brand-orange-ink"
                      )}
                    >
                      {fp.label}
                    </button>
                  ))}
                </div>
                {property.floorPlans[activeFloorPlan] && (
                  <div className="mt-5 rounded-[4px] border border-black/12 bg-canvas/65 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/12 pb-4">
                      <h3 className="font-editorial text-2xl font-medium text-brand-black">
                        {property.floorPlans[activeFloorPlan].label}
                      </h3>
                      <span className="tabular-nums rounded-[2px] bg-brand-black px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                        {property.floorPlans[activeFloorPlan].areaSqFt.toLocaleString()} sq.ft.
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-brand-black">
                      <strong>Spatial Layout:</strong>{" "}
                      {property.floorPlans[activeFloorPlan].configuration}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate">
                      {property.floorPlans[activeFloorPlan].notes}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Location & Connectivity */}
            <section className="editorial-card overflow-hidden rounded-[4px]">
              <div className="grid sm:grid-cols-12">
                <div className="p-7 sm:col-span-7 sm:p-9">
                  <Eyebrow index="05" className="mb-3">
                    Micro-Market &amp; Access
                  </Eyebrow>
                  <h2 className="font-editorial text-3xl font-medium text-brand-black">
                    Location &amp; Connectivity
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate">
                    Positioned within{" "}
                    <strong className="font-semibold text-brand-black">
                      {property.locality}, {property.city}
                    </strong>
                    , offering direct arterial connectivity to Ahmedabad&apos;s
                    premier commercial corridors, social infrastructure, and
                    upcoming transit nodes.
                  </p>
                  <PremiumButton
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    external
                    variant="outline"
                    size="sm"
                    className="mt-6"
                  >
                    <span>Explore Area on Maps</span>
                    <ExternalLink className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
                  </PremiumButton>
                </div>
                <div className="noir-grain flex flex-col items-center justify-center bg-obsidian p-7 text-center text-white sm:col-span-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[2px] border border-white/15 bg-surface-charcoal">
                    <Compass className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-editorial text-2xl font-medium">
                    {property.coordinatesPlaceholder}
                  </p>
                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-ember">
                    Verified Precinct
                  </p>
                </div>
              </div>
            </section>

            {/* Builder / Developer Info */}
            <section className="editorial-card-dark relative overflow-hidden rounded-[4px] p-7 text-white sm:p-9">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
              />
              <div className="flex items-center gap-2.5 text-brand-orange">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                  Developer &amp; RERA Credentials
                </span>
              </div>
              <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-editorial text-3xl font-medium text-white">
                    {property.builderPlaceholder.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-ember">
                    {property.builderPlaceholder.reraPlaceholder}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white/90">
                  <BadgeCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Shreeji Verified Listing
                </span>
              </div>
              <p className="mt-5 border-t border-white/12 pt-4 text-xs leading-relaxed text-slate-light">
                {property.builderPlaceholder.note}
              </p>
            </section>
          </div>

          {/* Right Sidebar: Advisory Desk & Schedule Visit */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 space-y-5">
              <div className="editorial-card-dark relative overflow-hidden rounded-[4px] p-6 text-white">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                    Private Advisory Desk
                  </span>
                  <span className="inline-block h-2 w-2 rounded-full bg-brand-orange" />
                </div>
                <p className="mt-3 font-editorial text-2xl font-medium">
                  Arrange a Confidential Inspection
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-light">
                  Speak directly with our senior real estate advisor for pricing
                  sheets, floor plans, and escorted site visits.
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-white/12 pt-4">
                  <PremiumButton
                    href="tel:+918980800903"
                    variant="outline-dark"
                    size="sm"
                    className="flex-1"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call +91 89808 00903</span>
                  </PremiumButton>
                </div>
              </div>

              <InquiryForm
                propertyId={property.id}
                defaultInterest={
                  property.purpose === "commercial"
                    ? "Commercial & Retail"
                    : property.purpose === "rent"
                    ? "Executive Leasing"
                    : "Residential Acquisition"
                }
                showVisitDate
                title="Schedule a Private Viewing"
              />
            </div>
          </aside>
        </div>

        {/* Related Properties */}
        {relatedProperties.length > 0 && (
          <section className="mt-24 border-t border-black/12 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Eyebrow className="mb-3">Curated Portfolio</Eyebrow>
                <h2 className="font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Similar Showcase Listings
                </h2>
              </div>
              <Link
                href="/properties"
                className="link-arrow inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-black transition-colors hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
              >
                <span className="link-underline">View All Properties</span>
                <ArrowUpRight className="arrow-tr h-3.5 w-3.5 text-brand-orange-ink" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {relatedProperties.map((item, idx) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  indexLabel={String(idx + 1).padStart(2, "0")}
                  enableViewTransition={false}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
