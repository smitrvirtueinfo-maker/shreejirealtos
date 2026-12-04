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
} from "lucide-react";
import type { Property } from "@/types/real-estate";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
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
    <div className="bg-canvas pt-24 pb-24 md:pt-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb & Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate"
          >
            <Link
              href="/properties"
              className="uppercase tracking-[0.16em] transition-colors hover:text-brand-black"
            >
              Properties
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate/60" aria-hidden="true" />
            <Link
              href={
                property.purpose === "commercial"
                  ? "/properties/commercial"
                  : "/properties/residential"
              }
              className="uppercase tracking-[0.16em] transition-colors hover:text-brand-black"
            >
              {property.purpose === "commercial" ? "Commercial" : "Residential"}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate/60" aria-hidden="true" />
            <span className="truncate max-w-[220px] sm:max-w-xs font-semibold text-brand-black">
              {property.title}
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 text-xs font-semibold uppercase tracking-wider text-brand-black transition-colors hover:border-brand-orange"
            >
              <Share2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>{copiedLink ? "Link Copied" : "Share"}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-pressed={favored}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold uppercase tracking-wider transition-colors",
                favored
                  ? "border-brand-orange bg-brand-orange-btn text-white"
                  : "border-black/15 bg-white text-brand-black hover:border-brand-orange"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", favored && "fill-current")} aria-hidden="true" />
              <span>{favored ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>

        {property.isDemoPlaceholder && (
          <PlaceholderNotice
            className="mt-6"
            message="This property detail page uses Phase 1 demonstration data. Verified unit pricing, GUJRERA numbers, and live availability will sync in Phase 2."
          />
        )}

        {/* Architectural Header */}
        <header className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
              {property.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-black px-3 py-1 font-semibold text-white">
                  <Sparkles className="h-3 w-3 text-brand-orange" aria-hidden="true" />
                  Featured
                </span>
              )}
              <span className="rounded-full bg-brand-orange-btn px-3 py-1 font-semibold text-white">
                {property.category}
              </span>
              <span className="rounded-full border border-black/15 bg-white px-3 py-1 font-semibold text-brand-black">
                {property.availability}
              </span>
            </div>

            <h1 className="mt-4 font-editorial text-4xl font-medium tracking-tight text-brand-black sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              {property.title}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate">
              <span className="inline-flex items-center gap-1.5 font-medium text-brand-black">
                <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                {property.locality}, {property.city}
              </span>
              {property.builderPlaceholder.reraPlaceholder && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate">
                  <BadgeCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  {property.builderPlaceholder.reraPlaceholder}
                </span>
              )}
            </div>
          </div>

          {/* Price Valuation Block */}
          <div className="flex flex-col items-start rounded-2xl border border-black/10 bg-white px-6 py-4 shadow-xs lg:items-end lg:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
              {priceLabel}
            </span>
            <span className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
              {property.priceDisplay}
            </span>
            <span className="mt-1 text-xs font-medium text-brand-orange-ink">
              {property.areaDisplay} · {purposeLabel}
            </span>
          </div>
        </header>

        {/* Bento Gallery + Lightbox */}
        <div className="mt-8">
          <PropertyGallery
            title={property.title}
            images={property.gallery}
            heroImage={property.heroImage}
          />
        </div>

        {/* Key Snapshot Strip */}
        <section
          aria-label="Property highlights"
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          <div className="rounded-2xl border border-black/10 bg-white px-5 py-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
              <BedDouble className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Configuration</span>
            </div>
            <p className="mt-1.5 font-editorial text-xl font-medium text-brand-black">
              {property.bhk || property.category}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white px-5 py-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
              <Maximize2 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Built-Up Area</span>
            </div>
            <p className="mt-1.5 font-editorial text-xl font-medium text-brand-black">
              {property.areaDisplay}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white px-5 py-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
              <BadgeCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Status</span>
            </div>
            <p className="mt-1.5 font-editorial text-xl font-medium text-brand-black">
              {property.availability}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white px-5 py-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate">
              <Building2 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Asset Category</span>
            </div>
            <p className="mt-1.5 font-editorial text-xl font-medium text-brand-black">
              {property.category}
            </p>
          </div>
        </section>

        {/* Main Content + Sticky Inquiry Sidebar */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-10 lg:col-span-7 xl:col-span-8">
            {/* Overview & Description */}
            <section className="rounded-3xl border border-black/10 bg-white p-7 sm:p-9">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                Property Dossier
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black">
                Architectural Overview
              </h2>
              {property.summary && (
                <p className="mt-4 text-base font-medium leading-relaxed text-brand-black">
                  {property.summary}
                </p>
              )}
              <p className="mt-3 text-sm leading-7 text-slate">
                {property.description ||
                  `${property.title} is a curated ${property.category.toLowerCase()} offering situated in ${property.locality}, ${property.city}. Contact our advisory desk for complete floor plates, specification sheets, and private inspection availability.`}
              </p>
            </section>

            {/* Specifications */}
            <section className="rounded-3xl border border-black/10 bg-white p-7 sm:p-9">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                Technical Profile
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black">
                Key Specifications
              </h2>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                {effectiveSpecifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-black/8 bg-canvas/70 px-5 py-4"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-brand-black">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <section className="rounded-3xl border border-black/10 bg-white p-7 sm:p-9">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                  Lifestyle &amp; Infrastructure
                </span>
                <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black">
                  Curated Amenities
                </h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {property.amenities.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 rounded-2xl border border-black/8 bg-canvas/60 px-4 py-3.5 text-sm font-medium text-brand-black"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange-ink">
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
              <section className="rounded-3xl border border-black/10 bg-white p-7 sm:p-9">
                <div className="flex items-center gap-2 text-brand-orange-ink">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                    Spatial Configurations
                  </span>
                </div>
                <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black">
                  Floor Plans (Illustrative)
                </h2>
                <div className="mt-5 flex flex-wrap gap-2">
                  {property.floorPlans.map((fp, idx) => (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() => setActiveFloorPlan(idx)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                        activeFloorPlan === idx
                          ? "border-brand-black bg-brand-black text-white"
                          : "border-black/15 bg-canvas text-brand-black hover:border-brand-orange"
                      )}
                    >
                      {fp.label}
                    </button>
                  ))}
                </div>
                {property.floorPlans[activeFloorPlan] && (
                  <div className="mt-5 rounded-2xl border border-black/10 bg-canvas/70 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
                      <h3 className="font-editorial text-2xl font-medium text-brand-black">
                        {property.floorPlans[activeFloorPlan].label}
                      </h3>
                      <span className="rounded-full bg-brand-black px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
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
            <section className="overflow-hidden rounded-3xl border border-black/10 bg-white">
              <div className="grid sm:grid-cols-12">
                <div className="p-7 sm:col-span-7 sm:p-9">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                    Micro-Market &amp; Access
                  </span>
                  <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black">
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
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-black/15 bg-canvas px-4 py-2 text-xs font-semibold uppercase tracking-wider text-brand-black transition-colors hover:border-brand-orange hover:bg-brand-black hover:text-white"
                  >
                    <span>Explore Area on Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div className="flex flex-col items-center justify-center bg-brand-black p-7 text-center text-white sm:col-span-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10">
                    <Compass className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-editorial text-2xl font-medium">
                    {property.coordinatesPlaceholder}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/60">
                    Verified Precinct
                  </p>
                </div>
              </div>
            </section>

            {/* Builder / Developer Info */}
            <section className="rounded-3xl border border-black/10 bg-brand-black p-7 text-white sm:p-9">
              <div className="flex items-center gap-2.5 text-brand-orange">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                  Developer &amp; RERA Credentials
                </span>
              </div>
              <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-editorial text-3xl font-medium text-white">
                    {property.builderPlaceholder.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-brand-orange">
                    {property.builderPlaceholder.reraPlaceholder}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90">
                  <BadgeCheck className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Shreeji Verified Listing
                </span>
              </div>
              <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/70">
                {property.builderPlaceholder.note}
              </p>
            </section>
          </div>

          {/* Right Sidebar: Advisory Desk & Schedule Visit */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-3xl border border-black/10 bg-brand-black p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                    Private Advisory Desk
                  </span>
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <p className="mt-2 font-editorial text-2xl font-medium">
                  Arrange a Confidential Inspection
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  Speak directly with our senior real estate advisor for pricing
                  sheets, floor plans, and escorted site visits.
                </p>
                <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
                  <a
                    href="tel:+919825000000"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-brand-orange hover:bg-brand-orange-btn"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call Advisor</span>
                  </a>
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
          <section className="mt-20 border-t border-black/12 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                  Curated Portfolio
                </span>
                <h2 className="mt-1 font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
                  Similar Showcase Listings
                </h2>
              </div>
              <Link
                href="/properties"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-black underline-offset-4 hover:text-brand-orange-ink hover:underline"
              >
                View All Properties
              </Link>
            </div>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {relatedProperties.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
