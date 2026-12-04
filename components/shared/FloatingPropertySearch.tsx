"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  X,
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronDown,
  MapPin,
  Building2,
} from "lucide-react";
import { AHMEDABAD_LOCALITIES } from "@/data/mockData";
import { cn } from "@/lib/utils";

const MODE_TABS = [
  { id: "sale", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "commercial", label: "Commercial" },
  { id: "sell", label: "Sell / List Property" },
] as const;

const SELLER_PROPERTY_TYPES = [
  "Independent Villa / Bungalow",
  "Penthouse / Sky Residence",
  "Luxury Apartment (3–5 BHK)",
  "Grade-A Commercial Floor / Retail",
  "Land / Redevelopment Plot",
];

export function FloatingPropertySearch() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<"sale" | "rent" | "commercial" | "sell">("sale");
  const [locality, setLocality] = useState("all");
  const [query, setQuery] = useState("");
  const [sellerType, setSellerType] = useState(SELLER_PROPERTY_TYPES[0]);

  const openModal = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    closeModal();

    if (mode === "sell") {
      const params = new URLSearchParams();
      params.set("interest", "Asset Disposition / Selling");
      if (locality !== "all") params.set("locality", locality);
      params.set("propertyType", sellerType);
      router.push(`/contact?${params.toString()}`);
      return;
    }

    const params = new URLSearchParams();
    params.set("purpose", mode);
    if (locality !== "all") params.set("locality", locality);
    if (query.trim()) params.set("q", query.trim());
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <>
      {/* Fixed Bottom-Right Animated & Bouncing Search Icon Button */}
      <div className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
        {!shouldReduceMotion && (
          <motion.span
            aria-hidden="true"
            animate={{
              scale: [1, 1.45, 1.45],
              opacity: [0.65, 0, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="pointer-events-none absolute inset-0 rounded-full bg-brand-orange"
          />
        )}

        <motion.button
          type="button"
          onClick={openModal}
          aria-label="Search properties or request valuation"
          aria-haspopup="dialog"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -8, 0, -4, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 2.2,
                  repeat: Infinity,
                  repeatDelay: 1.1,
                  ease: "easeInOut",
                }
          }
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08, y: 0 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
          className="relative inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/95 bg-brand-orange-btn text-white shadow-[0_14px_34px_-6px_rgba(241,89,44,0.65)] transition-colors duration-200 hover:bg-brand-black focus-visible:outline-brand-orange"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </motion.button>
      </div>

      {/* Native Accessible Modal Dialog (Baseline Widely Available) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="floating-search-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-black/12 bg-white p-0 text-brand-black shadow-[0_32px_90px_-20px_rgba(0,0,0,0.55)] backdrop:bg-black/65 backdrop:backdrop-blur-xs"
      >
        <div className="p-5 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                <span>Shreeji Property Finder</span>
              </div>
              <h2
                id="floating-search-title"
                className="mt-1 font-editorial text-2xl font-medium text-brand-black sm:text-3xl"
              >
                Search Properties or Request Valuation
              </h2>
            </div>

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close property search"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/15 bg-canvas text-brand-black transition-colors hover:border-brand-orange hover:text-brand-orange-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented Mode Tabs */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Property objective"
              className="inline-flex flex-wrap gap-1 rounded-2xl border border-black/10 bg-canvas p-1 sm:rounded-full"
            >
              {MODE_TABS.map((tab) => {
                const isActive = mode === tab.id;
                const isSellTab = tab.id === "sell";
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setMode(tab.id)}
                    className={cn(
                      "inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all",
                      isActive
                        ? isSellTab
                          ? "bg-brand-orange-btn text-white shadow-sm"
                          : "bg-brand-black text-white shadow-sm"
                        : "text-slate hover:bg-white hover:text-brand-black"
                    )}
                  >
                    {isSellTab && !isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-brand-orange"
                        aria-hidden="true"
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/3d-experience"
              onClick={closeModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-canvas px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-black transition-colors hover:border-brand-orange hover:text-brand-orange-ink"
            >
              <Box className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>3D Tours</span>
            </Link>
          </div>

          {/* Search / Valuation Form */}
          <search className="mt-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "sell" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-seller-type"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate"
                    >
                      Property Asset Type
                    </label>
                    <div className="relative">
                      <Building2
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-orange"
                        aria-hidden="true"
                      />
                      <select
                        id="modal-seller-type"
                        value={sellerType}
                        onChange={(e) => setSellerType(e.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/15 bg-canvas/70 pl-10 pr-10 text-sm font-medium text-brand-black focus:border-brand-orange focus:bg-white focus:outline-none"
                      >
                        {SELLER_PROPERTY_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-seller-locality"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate"
                    >
                      Ahmedabad Micro-Market
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-orange"
                        aria-hidden="true"
                      />
                      <select
                        id="modal-seller-locality"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/15 bg-canvas/70 pl-10 pr-10 text-sm font-medium text-brand-black focus:border-brand-orange focus:bg-white focus:outline-none"
                      >
                        <option value="all">Select Corridor / Locality</option>
                        {AHMEDABAD_LOCALITIES.map((loc) => (
                          <option key={loc.id} value={loc.name}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-search-query"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate"
                    >
                      Search Residence or Project
                    </label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
                        aria-hidden="true"
                      />
                      <input
                        ref={inputRef}
                        id="modal-search-query"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Penthouse, Villa, Grade-A Office..."
                        className="h-12 w-full rounded-xl border border-black/15 bg-canvas/70 pl-10 pr-4 text-sm text-brand-black placeholder:text-slate/70 focus:border-brand-orange focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-search-locality"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate"
                    >
                      Ahmedabad Locality
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-orange"
                        aria-hidden="true"
                      />
                      <select
                        id="modal-search-locality"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        className="h-12 w-full appearance-none rounded-xl border border-black/15 bg-canvas/70 pl-10 pr-10 text-sm font-medium text-brand-black focus:border-brand-orange focus:bg-white focus:outline-none"
                      >
                        <option value="all">All Prime Corridors</option>
                        {AHMEDABAD_LOCALITIES.map((loc) => (
                          <option key={loc.id} value={loc.name}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className={cn(
                  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors",
                  mode === "sell"
                    ? "bg-brand-orange-btn hover:bg-brand-black"
                    : "bg-brand-black hover:bg-brand-orange-btn"
                )}
              >
                {mode === "sell" ? (
                  <>
                    <span>Request Confidential Valuation</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Search Portfolio</span>
                  </>
                )}
              </button>
            </form>
          </search>

          {/* Popular Corridors */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-black/10 pt-4 text-xs">
            <span className="font-semibold uppercase tracking-[0.14em] text-slate">
              Popular:
            </span>
            {AHMEDABAD_LOCALITIES.slice(0, 4).map((loc) => (
              <Link
                key={loc.id}
                href={`/properties?locality=${encodeURIComponent(loc.name)}`}
                onClick={closeModal}
                className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-canvas px-3 py-1 text-[11px] font-medium text-brand-black transition-colors hover:border-brand-orange hover:text-brand-orange-ink"
              >
                <span>{loc.name}</span>
                <ArrowRight className="h-3 w-3 text-brand-orange" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
