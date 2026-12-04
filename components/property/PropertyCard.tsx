"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Maximize2, BedDouble, ArrowUpRight } from "lucide-react";
import type { Property } from "@/types/real-estate";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { cn } from "@/lib/utils";

export function PropertyCard({ property }: { property: Property }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favored = isFavorite(property.id);

  return (
    <article
      data-stagger-item
      className="editorial-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/65 hover:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.22)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-canvas-alt">
        <Image
          src={property.heroImage}
          alt={`${property.title} in ${property.locality}, Ahmedabad`}
          fill
          unoptimized={property.heroImage.startsWith("http")}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          {property.featured && (
            <span className="rounded-full bg-brand-orange-btn px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-xs">
              Featured
            </span>
          )}
          <span className="rounded-full bg-black/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md">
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
            "absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors",
            favored
              ? "border-brand-orange bg-brand-orange-btn text-white"
              : "border-white/40 bg-black/65 text-white hover:border-brand-orange hover:text-brand-orange"
          )}
        >
          <Heart className={cn("h-4 w-4", favored && "fill-current")} aria-hidden="true" />
        </button>

        <div className="absolute bottom-3 left-3.5 right-3.5">
          <span className="inline-block rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-black backdrop-blur-xs">
            {property.availability}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
          <span>{property.locality}, Ahmedabad</span>
        </div>

        <h3 className="mt-2.5 font-editorial text-2xl font-medium tracking-tight text-brand-black transition-colors group-hover:text-brand-orange-ink">
          <Link href={`/properties/${property.slug}`}>{property.title}</Link>
        </h3>

        <p className="mt-1.5 text-sm font-semibold text-brand-orange-ink">
          {property.priceDisplay}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-y border-black/10 py-3.5 text-xs text-slate">
          <div className="flex items-center gap-2">
            <BedDouble className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <span className="font-medium text-brand-black">{property.bhk}</span>
          </div>
          <div className="flex items-center gap-2">
            <Maximize2 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <span className="font-medium text-brand-black">{property.areaDisplay}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between pt-1">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate">
            {property.purpose === "sale"
              ? "Acquisition"
              : property.purpose === "rent"
              ? "Executive Lease"
              : "Commercial"}
          </span>
          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black transition-colors hover:text-brand-orange-ink"
          >
            <span>View Residence</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
