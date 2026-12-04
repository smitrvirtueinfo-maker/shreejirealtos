import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[78vh] items-center justify-center bg-canvas px-5 pt-28 pb-20 text-center text-brand-black">
      <div className="editorial-card max-w-xl rounded-2xl p-10 sm:p-14">
        <Compass className="mx-auto h-10 w-10 text-brand-orange" aria-hidden="true" />
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.26em] text-brand-orange-ink">
          404 &bull; Address Not Found
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-medium text-brand-black sm:text-5xl">
          This Page Could Not Be Located.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate">
          The address you requested may have moved or is not part of the
          Shreeji Realtors showcase. Return to our homepage or explore curated
          properties in Ahmedabad.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-brand-orange-btn px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-black transition-colors hover:border-brand-orange"
          >
            Browse Properties
          </Link>
        </div>
      </div>
    </section>
  );
}
