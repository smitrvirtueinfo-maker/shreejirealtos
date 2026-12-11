"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Maximize2, BedDouble, ArrowUpRight } from "lucide-react";
import type { Property } from "@/types/real-estate";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { TiltCard } from "@/components/shared/MotionPrimitives";
import { DistortionImage } from "@/components/shared/DistortionImage";
import { SharedElementTransition } from "@/components/shared/RouteTransition";
import { cn } from "@/lib/utils";

export function PropertyCard({
  property,
  enableTilt = false,
  enableDistortion = false,
  variant = "standard",
  indexLabel,
  enableViewTransition = true,
  className,
}: {
  property: Property;
  enableTilt?: boolean;
  enableDistortion?: boolean;
  variant?: "standard" | "editorial-hero";
  indexLabel?: string;
  enableViewTransition?: boolean;
  className?: string;
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(property.id);
  const isHero = variant === "editorial-hero";

  const imageSizes = isHero
    ? "(max-width: 1024px) 100vw, 58vw"
    : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw";

  const mediaFrame = enableDistortion ? (
    <DistortionImage
      src={property.heroImage}
      alt={`${property.title} in ${property.locality}, Ahmedabad`}
      fill
      unoptimized={property.heroImage.startsWith("http")}
      sizes={imageSizes}
      className="h-full w-full"
    />
  ) : (
    <Image
      src={property.heroImage}
      alt={`${property.title} in ${property.locality}, Ahmedabad`}
      fill
      unoptimized={property.heroImage.startsWith("http")}
      sizes={imageSizes}
      className="object-cover"
    />
  );

  return (
    <TiltCard
      enabled={enableTilt}
      staggerItem
      data-cursor="explore"
      className={cn(
        "editorial-card hover-lift group flex overflow-hidden rounded-[4px]",
        isHero ? "flex-col lg:grid lg:grid-cols-12" : "flex-col",
        className
      )}
    >
      <div
        className={cn(
          "hover-zoom hover-sheen relative w-full overflow-hidden bg-brand-black-soft",
          isHero
            ? "aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[430px]"
            : "aspect-[4/3]"
        )}
      >
        {enableViewTransition ? (
          <SharedElementTransition name={`property-hero-${property.slug}`}>
            <div className="relative h-full w-full">{mediaFrame}</div>
          </SharedElementTransition>
        ) : (
          mediaFrame
        )}

        <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/15 to-transparent opacity-90 group-hover:opacity-100" />

        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
          {property.featured && (
            <span className="rounded-full bg-brand-orange-btn px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              Featured
            </span>
          )}
          <span className="rounded-full border border-white/20 bg-obsidian/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md">
            {property.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(property.id)}
          aria-pressed={favored}
          aria-label={
            favored
              ? `Remove ${property.title} from saved properties`
              : `Save ${property.title} to favorites`
          }
          className={cn(
            "icon-hover absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md",
            favored
              ? "border-brand-orange bg-brand-orange-btn text-white"
              : "icon-hover-tint-dark border-white/35 bg-obsidian/65 text-white"
          )}
        >
          <Heart className={cn("h-4 w-4", favored && "fill-current")} aria-hidden="true" />
        </button>

        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-canvas/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-black backdrop-blur-xs">
            {property.availability}
          </span>
          {indexLabel && (
            <span className="tabular-nums font-editorial text-2xl font-medium text-white/80">
              {indexLabel}
            </span>
          )}
        </div>
      </div>

      <div
        className={cn(
          "relative z-20 flex flex-1 flex-col justify-between p-6 sm:p-7",
          isHero && "lg:col-span-5 lg:p-9"
        )}
      >
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-orange-ink" aria-hidden="true" />
            <span>{property.locality}, Ahmedabad</span>
          </div>

          <h3
            className={cn(
              "hover-title mt-3 font-editorial font-medium tracking-tight text-brand-black",
              isHero ? "text-3xl leading-[1.08] sm:text-4xl" : "text-2xl leading-snug"
            )}
          >
            <Link
              href={`/properties/${property.slug}`}
              transitionTypes={["nav-forward"]}
            >
              {property.title}
            </Link>
          </h3>

          <p className="mt-2 tabular-nums text-sm font-semibold text-brand-orange-ink">
            {property.priceDisplay}
          </p>

          {isHero && property.summary && (
            <p className="mt-4 text-sm leading-relaxed text-slate">
              {property.summary}
            </p>
          )}
        </div>

        <div className="mt-6">
          <div className="grid grid-cols-2 gap-3 border-y border-black/12 py-3.5 text-xs text-slate">
            <div className="flex items-center gap-2">
              <BedDouble className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span className="font-medium text-brand-black">{property.bhk}</span>
            </div>
            <div className="flex items-center gap-2">
              <Maximize2 className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
              <span className="tabular-nums font-medium text-brand-black">
                {property.areaDisplay}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate">
              {property.purpose === "sale"
                ? "Acquisition"
                : property.purpose === "rent"
                ? "Executive Lease"
                : "Commercial"}
            </span>
            <Link
              href={`/properties/${property.slug}`}
              transitionTypes={["nav-forward"]}
              className="link-arrow inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black transition-colors hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
            >
              <span className="link-underline">View Dossier</span>
              <ArrowUpRight className="arrow-tr h-3.5 w-3.5 text-brand-orange-ink" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
