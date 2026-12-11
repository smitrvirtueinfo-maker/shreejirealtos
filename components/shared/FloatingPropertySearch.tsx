"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  X,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Building2,
  Wallet,
} from "lucide-react";
import { AHMEDABAD_LOCALITIES, MOCK_PROPERTIES } from "@/data/mockData";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { useFinePointerMotion } from "@/components/shared/MotionPrimitives";
import { MOTION } from "@/lib/tokens";
import { cn } from "@/lib/utils";

const MODE_TABS = [
  { id: "sale", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "commercial", label: "Commercial" },
  { id: "sell", label: "Sell / List Property" },
] as const;

const BUDGET_OPTIONS = [
  { id: "all", label: "All Price Bands" },
  { id: "2cr-5cr", label: "₹2 Cr – ₹5 Cr" },
  { id: "5cr-plus", label: "₹5 Cr & Above" },
  { id: "lease", label: "Executive Lease" },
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
  const { effectsDisabled } = useImmersive();
  const fineMotion = useFinePointerMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<"sale" | "rent" | "commercial" | "sell">("sale");
  const [locality, setLocality] = useState("all");
  const [budget, setBudget] = useState("all");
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

  // Global Cmd/Ctrl+K shortcut for instant portfolio finder
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) {
          closeModal();
        } else {
          openModal();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const previewMatchCount = useMemo(() => {
    if (mode === "sell") return 0;
    return MOCK_PROPERTIES.filter((p) => {
      if (p.purpose !== mode) return false;
      if (locality !== "all" && p.locality !== locality) return false;
      if (budget !== "all" && p.budgetBucket !== budget) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    }).length;
  }, [mode, locality, budget, query]);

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
    if (budget !== "all") params.set("budget", budget);
    if (query.trim()) params.set("q", query.trim());
    router.push(`/properties?${params.toString()}`);
  };

  const inputClass =
    "input-premium-dark h-12 w-full rounded-[2px] border border-white/18 bg-surface-charcoal pl-10 pr-4 text-base text-white placeholder:text-slate-light/70 focus:border-brand-orange focus:bg-surface-elevated focus:outline-none sm:text-sm";

  return (
    <>
      {/* Fixed Bottom-Right Architectural Search Concierge Trigger */}
      <div className="group fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
        {!effectsDisabled && (
          <motion.span
            aria-hidden="true"
            animate={{
              scale: [1, 1.35, 1.35],
              opacity: [0.42, 0, 0],
            }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="pointer-events-none absolute inset-0 rounded-full border border-brand-orange/70"
          />
        )}

        <motion.button
          type="button"
          onClick={openModal}
          data-cursor="open"
          data-cursor-label="Finder"
          aria-label="Search properties or request valuation (Shortcut Command K)"
          aria-haspopup="dialog"
          whileHover={fineMotion ? { scale: 1.04 } : undefined}
          whileTap={!effectsDisabled ? { scale: 0.96 } : undefined}
          className="relative inline-flex h-13 items-center gap-2.5 rounded-full border border-brand-orange/70 bg-obsidian/95 px-4 text-white shadow-[0_18px_42px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand-orange hover:bg-brand-orange-btn hover:shadow-[0_18px_44px_-8px_rgba(241,89,44,0.72)] focus-visible:border-brand-orange focus-visible:bg-brand-orange-btn sm:h-14"
        >
          <Search
            className="h-4.5 w-4.5 text-brand-orange transition-colors group-hover:text-white"
            aria-hidden="true"
          />
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] sm:inline">
            Finder
          </span>
          <kbd className="hidden rounded-[2px] border border-white/20 bg-white/8 px-1.5 py-0.5 text-[9px] font-medium text-white/75 lg:inline-block">
            ⌘K
          </kbd>
        </motion.button>
      </div>

      {/* Native Accessible Modal Dialog */}
      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-labelledby="floating-search-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-[0_36px_100px_-20px_rgba(0,0,0,0.9)] backdrop:bg-black/80 backdrop:backdrop-blur-xs"
      >
        <div className="arch-grid-dark relative max-h-[88dvh] overflow-y-auto p-5 sm:p-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
          />

          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-5">
            <div>
              <div className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-orange">
                <span className="h-px w-6 bg-brand-orange" aria-hidden="true" />
                <span>Shreeji Property Finder</span>
              </div>
              <h1
                id="floating-search-title"
                className="mt-2 font-editorial text-2xl font-medium tracking-tight text-white sm:text-3xl"
              >
                Search Portfolio or Request Valuation
              </h1>
            </div>

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close property search"
              className="icon-hover icon-hover-tint-dark touch-target-44 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-white/20 bg-surface-charcoal text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented Mode Tabs */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Property objective"
              className="inline-flex flex-wrap gap-1.5 rounded-[2px] border border-white/12 bg-surface-charcoal p-1"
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
                      "chip-interactive relative inline-flex min-h-9 items-center gap-2 rounded-[2px] border border-transparent px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
                      isActive
                        ? isSellTab
                          ? "text-white"
                          : "text-obsidian"
                        : "text-slate-light hover:bg-white/6 hover:text-white"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={effectsDisabled ? undefined : "finder-active-tab"}
                        transition={{ duration: 0.25, ease: MOTION.ease }}
                        className={cn(
                          "absolute inset-0 rounded-[2px]",
                          isSellTab ? "bg-brand-orange-btn" : "bg-white"
                        )}
                      />
                    )}
                    {isSellTab && !isActive && (
                      <span
                        className="relative z-10 h-1.5 w-1.5 rounded-full bg-brand-orange"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {mode !== "sell" && (
              <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.2em] text-ember">
                {String(previewMatchCount).padStart(2, "0")} Showcase{" "}
                {previewMatchCount === 1 ? "Match" : "Matches"}
              </span>
            )}
          </div>

          {/* Search / Valuation Form */}
          <search className="mt-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === "sell" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="field-group-dark">
                    <label
                      htmlFor="modal-seller-type"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light"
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
                        className={cn(
                          inputClass,
                          "appearance-none pr-10 [&>option]:bg-surface-charcoal"
                        )}
                      >
                        {SELLER_PROPERTY_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-light"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="field-group-dark">
                    <label
                      htmlFor="modal-seller-locality"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light"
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
                        className={cn(
                          inputClass,
                          "appearance-none pr-10 [&>option]:bg-surface-charcoal"
                        )}
                      >
                        <option value="all">Select Corridor / Locality</option>
                        {AHMEDABAD_LOCALITIES.map((loc) => (
                          <option key={loc.id} value={loc.name}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-light"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="field-group-dark sm:col-span-3">
                    <label
                      htmlFor="modal-search-query"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light"
                    >
                      Search Residence, Landmark, or Configuration
                    </label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-light"
                        aria-hidden="true"
                      />
                      <input
                        ref={inputRef}
                        id="modal-search-query"
                        type="search"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Penthouse, Courtyard Villa, Grade-A Office..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="field-group-dark sm:col-span-2">
                    <label
                      htmlFor="modal-search-locality"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light"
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
                        className={cn(
                          inputClass,
                          "appearance-none pr-10 [&>option]:bg-surface-charcoal"
                        )}
                      >
                        <option value="all">All Prime Corridors</option>
                        {AHMEDABAD_LOCALITIES.map((loc) => (
                          <option key={loc.id} value={loc.name}>
                            {loc.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-light"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="field-group-dark sm:col-span-1">
                    <label
                      htmlFor="modal-search-budget"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light"
                    >
                      Budget Tier
                    </label>
                    <div className="relative">
                      <Wallet
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-orange"
                        aria-hidden="true"
                      />
                      <select
                        id="modal-search-budget"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className={cn(
                          inputClass,
                          "appearance-none pr-9 [&>option]:bg-surface-charcoal"
                        )}
                      >
                        {BUDGET_OPTIONS.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-light"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className={cn(
                  "btn-premium inline-flex h-12 w-full items-center justify-center gap-2 rounded-[2px] px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white",
                  mode === "sell"
                    ? "btn-premium-primary-dark"
                    : "btn-premium-dark border-white/25"
                )}
              >
                {mode === "sell" ? (
                  <>
                    <span>Request Confidential Valuation</span>
                    <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Explore Portfolio</span>
                  </>
                )}
              </button>
            </form>
          </search>

          {/* Popular Corridors */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/12 pt-5 text-xs">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
              Corridors:
            </span>
            {AHMEDABAD_LOCALITIES.slice(0, 4).map((loc) => (
              <Link
                key={loc.id}
                href={`/properties?locality=${encodeURIComponent(loc.name)}`}
                onClick={closeModal}
                className="chip-interactive inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/16 bg-surface-charcoal px-3.5 py-1 text-[11px] font-medium text-white/90 hover:border-brand-orange hover:text-brand-orange sm:min-h-9"
              >
                <span>{loc.name}</span>
                <ArrowRight className="arrow-r h-3 w-3 text-brand-orange" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
