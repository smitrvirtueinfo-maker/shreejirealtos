import React from "react";
import { ArrowLeft, Compass } from "lucide-react";
import { PremiumButton } from "@/components/shared/PremiumButton";

export default function NotFound() {
  return (
    <section className="noir-grain relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-obsidian px-5 pt-32 pb-20 text-center text-white">
      <div
        aria-hidden="true"
        className="arch-grid-dark pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-orange/14 blur-[140px]"
      />
      <div className="editorial-card-dark relative z-10 max-w-xl overflow-hidden rounded-[4px] p-10 sm:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
        />
        <Compass className="mx-auto h-10 w-10 text-brand-orange" aria-hidden="true" />
        <p className="mt-5 tabular-nums text-[11px] font-semibold uppercase tracking-[0.26em] text-ember">
          404 &bull; Address Not Found
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-medium text-white sm:text-5xl">
          This Page Could Not Be Located.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-light">
          The address you requested may have moved or is not part of the
          Shreeji Realtors showcase. Return to our homepage or explore curated
          properties in Ahmedabad.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <PremiumButton href="/" variant="primary-dark" size="md" sheen>
            <ArrowLeft className="arrow-l h-3.5 w-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </PremiumButton>
          <PremiumButton href="/properties" variant="outline-dark" size="md">
            Browse Properties
          </PremiumButton>
        </div>
      </div>
    </section>
  );
}
