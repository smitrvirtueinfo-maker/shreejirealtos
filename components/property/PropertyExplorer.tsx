"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import type { ListingPurpose, Property } from "@/types/real-estate";
import { PropertyCard } from "@/components/property/PropertyCard";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { fetchPropertiesPaginated } from "@/services/api";

interface PropertyExplorerProps {
  initialProperties: Property[];
  lockedPurpose?: ListingPurpose;
  purposeScope?: ListingPurpose[];
}

export function PropertyExplorer({
  initialProperties,
  lockedPurpose,
  purposeScope,
}: PropertyExplorerProps) {
  const searchParams = useSearchParams();
  const { isFavorite } = useFavorites();

  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [isLiveSynced, setIsLiveSynced] = useState(false);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [purpose, setPurpose] = useState<string>(
    lockedPurpose ?? searchParams.get("purpose") ?? "all"
  );
  const [locality, setLocality] = useState(searchParams.get("locality") ?? "all");
  const [category, setCategory] = useState(searchParams.get("type") ?? "all");
  const [bhk, setBhk] = useState(searchParams.get("bhk") ?? "all");
  const [budget, setBudget] = useState(searchParams.get("budget") ?? "all");
  const [minArea, setMinArea] = useState(searchParams.get("area") ?? "0");
  const [availability, setAvailability] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(
    searchParams.get("favorites") === "true"
  );
  const [isFiltering, setIsFiltering] = useState(false);
  const searchKey = searchParams.toString();
  const [prevSearchKey, setPrevSearchKey] = useState(searchKey);

  if (searchKey !== prevSearchKey) {
    setPrevSearchKey(searchKey);
    const qParam = searchParams.get("q");
    const purposeParam = searchParams.get("purpose");
    const locParam = searchParams.get("locality");
    const favParam = searchParams.get("favorites");
    setQuery(qParam ?? "");
    if (!lockedPurpose) setPurpose(purposeParam ?? "all");
    setLocality(locParam ?? "all");
    setFavoritesOnly(favParam === "true");
  }

  const purposeScopeKey = purposeScope?.join(",") ?? "";

  useEffect(() => {
    let active = true;
    const allowedPurposes = purposeScopeKey
      ? (purposeScopeKey.split(",") as ListingPurpose[])
      : [];

    fetchPropertiesPaginated({
      purpose: lockedPurpose,
      perPage: 50,
    })
      .then((res) => {
        if (!active) return;
        const scoped = allowedPurposes.length
          ? res.data.filter((p) => allowedPurposes.includes(p.purpose))
          : res.data;
        setProperties(scoped);
        setIsLiveSynced(true);
      })
      .catch(() => {
        // Keep initial fallback properties if backend API is unreachable
      });

    return () => {
      active = false;
    };
  }, [lockedPurpose, purposeScopeKey]);

  const localities = useMemo(
    () => Array.from(new Set(properties.map((p) => p.locality))),
    [properties]
  );
  const categories = useMemo(
    () => Array.from(new Set(properties.map((p) => p.category))),
    [properties]
  );
  const bhkOptions = useMemo(
    () => Array.from(new Set(properties.map((p) => p.bhk))),
    [properties]
  );
  const availabilityOptions = useMemo(
    () => Array.from(new Set(properties.map((p) => p.availability))),
    [properties]
  );

  const triggerFilterFeedback = () => {
    setIsFiltering(true);
    setTimeout(() => setIsFiltering(false), 180);
  };

  const resetFilters = () => {
    setQuery("");
    if (!lockedPurpose) setPurpose("all");
    setLocality("all");
    setCategory("all");
    setBhk("all");
    setBudget("all");
    setMinArea("0");
    setAvailability("all");
    setFavoritesOnly(false);
    triggerFilterFeedback();
  };

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (lockedPurpose && p.purpose !== lockedPurpose) return false;
      if (purposeScope?.length && !purposeScope.includes(p.purpose)) return false;
      if (!lockedPurpose && purpose !== "all" && p.purpose !== purpose) return false;
      if (locality !== "all" && p.locality !== locality) return false;
      if (category !== "all" && p.category !== category) return false;
      if (bhk !== "all" && p.bhk !== bhk) return false;
      if (budget !== "all" && p.budgetBucket !== budget) return false;
      if (availability !== "all" && p.availability !== availability) return false;
      if (Number(minArea) > 0 && p.areaSqFt < Number(minArea)) return false;
      if (favoritesOnly && !isFavorite(p.id)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [
    properties,
    lockedPurpose,
    purposeScope,
    purpose,
    locality,
    category,
    bhk,
    budget,
    availability,
    minArea,
    favoritesOnly,
    query,
    isFavorite,
  ]);

  const selectClass =
    "h-11 w-full rounded-xl border border-black/15 bg-canvas/60 px-3 text-sm text-brand-black focus:border-brand-orange focus:bg-white focus:outline-none";

  return (
    <div className="space-y-8">
      <PlaceholderNotice
        title={isLiveSynced ? "Verified Portfolio" : "Advisory Notice"}
        message={
          isLiveSynced
            ? "Showing live published Ahmedabad properties synced from the Shreeji Realtors Admin inventory."
            : "Showing showcase portfolio. Verified Ahmedabad inventory syncs automatically when the backend API is connected."
        }
      />

      {/* Search & Filter Panel */}
      <search className="editorial-card rounded-2xl p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-black">
            <SlidersHorizontal className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <span>Refine Portfolio</span>
          </div>
          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-black">
              <input
                type="checkbox"
                checked={favoritesOnly}
                onChange={(e) => {
                  setFavoritesOnly(e.target.checked);
                  triggerFilterFeedback();
                }}
                className="h-4 w-4 accent-brand-orange"
              />
              <span>Saved Only</span>
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate hover:text-brand-orange-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Keyword Search */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-query" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Keyword
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
                aria-hidden="true"
              />
              <input
                id="filter-query"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Locality, penthouse, villa..."
                className="h-11 w-full rounded-xl border border-black/15 bg-canvas/60 pl-9 pr-3 text-sm text-brand-black placeholder:text-slate/70 focus:border-brand-orange focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Purpose */}
          {!lockedPurpose && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="filter-purpose" className="text-xs font-semibold uppercase tracking-wider text-slate">
                Transaction
              </label>
              <select
                id="filter-purpose"
                value={purpose}
                onChange={(e) => {
                  setPurpose(e.target.value);
                  triggerFilterFeedback();
                }}
                className={selectClass}
              >
                <option value="all">All (Buy, Rent &amp; Commercial)</option>
                <option value="sale">Buy / Acquisition</option>
                <option value="rent">Rent / Executive Lease</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>
          )}

          {/* Location */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-locality" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Ahmedabad Locality
            </label>
            <select
              id="filter-locality"
              value={locality}
              onChange={(e) => {
                setLocality(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="all">All Localities</option>
              {localities.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Property Type */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-type" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Property Type
            </label>
            <select
              id="filter-type"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="all">All Types</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* BHK */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-bhk" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Configuration / BHK
            </label>
            <select
              id="filter-bhk"
              value={bhk}
              onChange={(e) => {
                setBhk(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="all">Any Configuration</option>
              {bhkOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-budget" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Budget Tier
            </label>
            <select
              id="filter-budget"
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="all">All Tiers</option>
              <option value="2cr-5cr">Mid-Luxury</option>
              <option value="5cr-plus">Flagship</option>
              <option value="lease">Lease / Rental Terms</option>
            </select>
          </div>

          {/* Min Area */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-area" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Minimum Area
            </label>
            <select
              id="filter-area"
              value={minArea}
              onChange={(e) => {
                setMinArea(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="0">Any Size</option>
              <option value="2500">2,500+ sq.ft.</option>
              <option value="4000">4,000+ sq.ft.</option>
              <option value="5500">5,500+ sq.ft.</option>
            </select>
          </div>

          {/* Availability */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-availability" className="text-xs font-semibold uppercase tracking-wider text-slate">
              Availability
            </label>
            <select
              id="filter-availability"
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                triggerFilterFeedback();
              }}
              className={selectClass}
            >
              <option value="all">All Statuses</option>
              {availabilityOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </search>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-widest text-slate">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
        </span>
      </div>

      {/* Loading Skeleton or Results */}
      {isFiltering ? (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-[430px] animate-pulse rounded-2xl border border-black/10 bg-white p-5"
            >
              <div className="h-56 w-full rounded-xl bg-canvas-alt" />
              <div className="mt-5 h-4 w-2/3 rounded bg-canvas-alt" />
              <div className="mt-3 h-6 w-4/5 rounded bg-canvas-alt" />
              <div className="mt-6 h-10 w-full rounded bg-canvas-alt" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="editorial-card rounded-2xl px-6 py-16 text-center">
          <h3 className="font-editorial text-2xl text-brand-black">
            No Matching Listings
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate">
            Adjust your locality, configuration, or saved filter criteria to explore
            available properties.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-black px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-brand-orange-btn"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
