"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calculator, SlidersHorizontal } from "lucide-react";
import type { Property } from "@/types/real-estate";
import { CountUpMetric } from "@/components/shared/MotionPrimitives";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { cn } from "@/lib/utils";

type BudgetBucketKey = "all" | "under-2cr" | "2cr-5cr" | "5cr-plus" | "lease";

function formatINRCompact(lacs: number): string {
  if (lacs >= 100) {
    const cr = lacs / 100;
    return `₹ ${cr.toFixed(cr % 1 === 0 ? 0 : 2)} Cr`;
  }
  return `₹ ${Math.round(lacs)} Lac`;
}

function formatINRFullCompact(rupees: number): string {
  if (rupees >= 10_000_000) {
    return `₹ ${(rupees / 10_000_000).toFixed(2)} Cr`;
  }
  return `₹ ${Math.round(rupees / 100_000)} Lac`;
}

function bucketFromLacs(lacs: number): Exclude<BudgetBucketKey, "all" | "lease"> {
  if (lacs < 200) return "under-2cr";
  if (lacs <= 500) return "2cr-5cr";
  return "5cr-plus";
}

const BUCKET_LABELS: Record<BudgetBucketKey, string> = {
  all: "All Curated Tiers",
  "under-2cr": "Under ₹ 2 Cr",
  "2cr-5cr": "₹ 2 Cr – ₹ 5 Cr",
  "5cr-plus": "₹ 5 Cr+",
  lease: "Executive Lease",
};

interface SmartAdvisoryToolsProps {
  properties: Property[];
}

export function SmartAdvisoryTools({ properties }: SmartAdvisoryToolsProps) {
  // Acquisition budget stored in ₹ Lakhs (75L = 75, 3.5 Cr = 350, 20 Cr = 2000)
  const [budgetLacs, setBudgetLacs] = useState(350);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.7);
  const [tenureYears, setTenureYears] = useState(20);

  const [syncWithBudget, setSyncWithBudget] = useState(true);
  const [manualBucket, setManualBucket] = useState<BudgetBucketKey>("2cr-5cr");

  const activeBucket: BudgetBucketKey = syncWithBudget
    ? bucketFromLacs(budgetLacs)
    : manualBucket;

  const { emi, loanAmount, totalInterest, principalSharePct } = useMemo(() => {
    const totalPrice = budgetLacs * 100_000;
    const principal = totalPrice * (1 - downPaymentPct / 100);
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    if (monthlyRate <= 0 || months <= 0) {
      const flatEmi = Math.round(principal / Math.max(1, months));
      return {
        emi: flatEmi,
        loanAmount: Math.round(principal),
        totalInterest: 0,
        principalSharePct: 100,
      };
    }

    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
    const totalPayable = monthlyEmi * months;
    const interestPayable = Math.max(0, totalPayable - principal);
    const share = Math.round((principal / totalPayable) * 100);

    return {
      emi: Math.round(monthlyEmi),
      loanAmount: Math.round(principal),
      totalInterest: Math.round(interestPayable),
      principalSharePct: Math.min(100, Math.max(5, share)),
    };
  }, [budgetLacs, downPaymentPct, interestRate, tenureYears]);

  const matchedProperties = useMemo(() => {
    if (activeBucket === "all") return properties;
    return properties.filter((p) => p.budgetBucket === activeBucket);
  }, [properties, activeBucket]);

  const handleBudgetPreset = (nextLacs: number) => {
    setBudgetLacs(nextLacs);
    setSyncWithBudget(true);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: EMI & Acquisition Planner */}
      <div className="rounded-[4px] border border-white/12 bg-brand-black-soft p-6 sm:p-8 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              EMI &amp; Equity Planner
            </span>
            <h3 className="mt-1.5 font-editorial text-2xl font-medium text-white sm:text-3xl">
              Acquisition Financing Estimator
            </h3>
          </div>
          <span className="rounded-full border border-white/15 bg-obsidian px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ember">
            Planning Tool
          </span>
        </div>

        {/* Live Animated EMI Readout */}
        <div className="mt-6 rounded-[4px] border border-white/12 bg-obsidian p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-light">
                Estimated Monthly Installment
              </span>
              <div className="mt-1.5 font-editorial text-4xl font-medium tracking-tight text-white sm:text-5xl">
                <CountUpMetric value={emi} prefix="₹ " formatIndian />
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
                Target Budget Tier
              </span>
              <div className="mt-1 text-xs font-semibold text-brand-orange">
                {BUCKET_LABELS[bucketFromLacs(budgetLacs)]}
              </div>
            </div>
          </div>

          {/* Principal vs Interest Ratio Split */}
          <div className="mt-5">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${principalSharePct}%` }}
                className="bg-brand-orange transition-[width] duration-300"
              />
              <div
                style={{ width: `${100 - principalSharePct}%` }}
                className="bg-ember/75 transition-[width] duration-300"
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Sanctioned Loan
                </span>
                <span className="mt-0.5 block font-semibold text-white">
                  {formatINRFullCompact(loanAmount)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Own Equity ({downPaymentPct}%)
                </span>
                <span className="mt-0.5 block font-semibold text-white">
                  {formatINRCompact((budgetLacs * downPaymentPct) / 100)}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-light">
                  Est. Interest Outflow
                </span>
                <span className="mt-0.5 block font-semibold text-ember">
                  {formatINRFullCompact(totalInterest)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="mt-7 space-y-6">
          {/* Acquisition Budget Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="emi-budget-range"
                className="font-semibold uppercase tracking-[0.16em] text-slate-light"
              >
                Indicative Property Value
              </label>
              <span className="tabular-nums font-semibold text-white">
                {formatINRCompact(budgetLacs)}
              </span>
            </div>
            <input
              id="emi-budget-range"
              type="range"
              min={75}
              max={2000}
              step={25}
              value={budgetLacs}
              onChange={(e) => {
                setBudgetLacs(Number(e.target.value));
                setSyncWithBudget(true);
              }}
              className="mt-2 h-1.5 w-full cursor-pointer accent-brand-orange"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                { label: "₹1.5 Cr", value: 150 },
                { label: "₹3.5 Cr", value: 350 },
                { label: "₹6.5 Cr", value: 650 },
                { label: "₹12 Cr", value: 1200 },
              ].map((chip) => (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => handleBudgetPreset(chip.value)}
                  className={cn(
                    "rounded-[2px] border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors",
                    budgetLacs === chip.value
                      ? "border-brand-orange bg-brand-orange-btn text-white"
                      : "border-white/15 bg-obsidian text-slate-light hover:border-white/40 hover:text-white"
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Down Payment */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="emi-downpayment-range"
                  className="font-semibold uppercase tracking-[0.16em] text-slate-light"
                >
                  Down Payment
                </label>
                <span className="tabular-nums font-semibold text-white">
                  {downPaymentPct}%
                </span>
              </div>
              <input
                id="emi-downpayment-range"
                type="range"
                min={15}
                max={50}
                step={5}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-brand-orange"
              />
            </div>

            {/* Interest Rate */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="emi-rate-range"
                  className="font-semibold uppercase tracking-[0.16em] text-slate-light"
                >
                  Interest Rate (p.a.)
                </label>
                <span className="tabular-nums font-semibold text-white">
                  {interestRate.toFixed(1)}%
                </span>
              </div>
              <input
                id="emi-rate-range"
                type="range"
                min={7.5}
                max={11.5}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-brand-orange"
              />
            </div>
          </div>

          {/* Tenure Selector */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-[0.16em] text-slate-light">
                Tenure (Years)
              </span>
              <span className="tabular-nums font-semibold text-white">
                {tenureYears} Years
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {[10, 15, 20, 25, 30].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setTenureYears(yr)}
                  className={cn(
                    "rounded-[2px] border py-2 text-xs font-semibold transition-colors",
                    tenureYears === yr
                      ? "border-brand-orange bg-brand-orange-btn text-white"
                      : "border-white/15 bg-obsidian text-slate-light hover:border-white/40 hover:text-white"
                  )}
                >
                  {yr}Y
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-slate-light">
          Indicative financial estimator for planning only. Lending rates, stamp duty, and final
          eligibility are subject to bank institutional underwriting.
        </p>
      </div>

      {/* Right: Budget-to-Properties Live Matcher */}
      <div className="flex flex-col justify-between rounded-[4px] border border-white/12 bg-brand-black-soft p-6 sm:p-8 lg:col-span-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Portfolio Matcher
              </span>
              <h3 className="mt-1.5 font-editorial text-2xl font-medium text-white sm:text-3xl">
                Budget-Matched Listings
              </h3>
            </div>
            <div className="text-right">
              <div className="font-editorial text-3xl font-medium leading-none text-brand-orange">
                <CountUpMetric value={matchedProperties.length} padZero />
              </div>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-slate-light">
                Matches Found
              </span>
            </div>
          </div>

          {/* Budget Bucket Filter Pills + Sync Status */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(["all", "under-2cr", "2cr-5cr", "5cr-plus", "lease"] as BudgetBucketKey[]).map(
              (bucket) => {
                const isSelected = activeBucket === bucket;
                return (
                  <button
                    key={bucket}
                    type="button"
                    onClick={() => {
                      setSyncWithBudget(false);
                      setManualBucket(bucket);
                    }}
                    className={cn(
                      "rounded-[2px] border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                      isSelected
                        ? "border-brand-orange bg-brand-orange-btn text-white"
                        : "border-white/15 bg-obsidian text-slate-light hover:border-white/40 hover:text-white"
                    )}
                  >
                    {BUCKET_LABELS[bucket]}
                  </button>
                );
              }
            )}
          </div>

          {/* Matched Listings Cards */}
          <div className="mt-6 space-y-3.5">
            {matchedProperties.length > 0 ? (
              matchedProperties.slice(0, 3).map((prop) => (
                <Link
                  key={prop.id}
                  href={`/properties/${prop.slug}`}
                  transitionTypes={["nav-forward"]}
                  data-cursor="open"
                  className="group flex items-center gap-4 rounded-[4px] border border-white/12 bg-obsidian p-3.5 transition-colors hover:border-brand-orange/55"
                >
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-[2px] border border-white/10">
                    <Image
                      src={prop.heroImage}
                      alt={prop.title}
                      fill
                      sizes="110px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-orange">
                      <span>{prop.locality}</span>
                      {prop.isDemoPlaceholder && (
                        <span className="rounded-full border border-white/20 px-2 py-0.5 text-[9px] text-slate-light">
                          Demo Showcase
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 truncate font-editorial text-lg font-medium text-white group-hover:text-brand-orange">
                      {prop.title}
                    </h4>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-light">
                      <span>
                        {prop.bhk} &bull; {prop.areaDisplay}
                      </span>
                      <span className="font-medium text-white">{prop.priceDisplay}</span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-brand-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))
            ) : (
              <div className="rounded-[4px] border border-white/12 bg-obsidian p-6 text-center">
                <p className="font-editorial text-xl text-white">
                  No Pre-Listed Showcase in {BUCKET_LABELS[activeBucket]}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-light">
                  Live verified inventory within this budget band is sourced through direct
                  South Bopal advisory mandates without placeholder price fabrication.
                </p>
                <div className="mt-5">
                  <PremiumButton
                    href={`/contact?interest=${encodeURIComponent(
                      `Bespoke Acquisition (${BUCKET_LABELS[activeBucket]})`
                    )}`}
                    variant="ghost-orange"
                    size="sm"
                  >
                    <span>Request Off-Market Mandate</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </PremiumButton>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <span className="text-[11px] text-slate-light">
            {syncWithBudget
              ? "Auto-synced to your financing slider budget."
              : "Filtered manually by tier."}
          </span>
          <PremiumButton
            href={
              activeBucket === "all"
                ? "/properties"
                : `/properties?budget=${encodeURIComponent(activeBucket)}`
            }
            variant="primary-dark"
            size="sm"
          >
            <span>Open Full Filtered Index</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </PremiumButton>
        </div>
      </div>
    </div>
  );
}
