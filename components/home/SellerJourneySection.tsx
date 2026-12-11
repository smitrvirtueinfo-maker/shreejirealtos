"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Compass,
  Users,
} from "lucide-react";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { Eyebrow } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { cn } from "@/lib/utils";

const SELLER_JOURNEY_STEPS = [
  {
    step: "01",
    tag: "Valuation",
    phase: "Benchmark & Audit",
    title: "Micro-Market Valuation & Positioning",
    summary:
      "Data-backed pricing benchmarks across Ambli–Bopal, SBR, Thaltej, and SG Highway—avoiding underpricing or stale portal exposure.",
    detail:
      "We audit recent comparable closures, floor-plate efficiency, solar orientation, and micro-market demand velocity before setting a bespoke mandate price band.",
    deliverable: "Confidential Pricing Benchmark Dossier",
    image: "/images/ahmedabad-courtyard.jpg",
    imageAlt: "Ahmedabad architectural courtyard villa evaluation",
    icon: BarChart3,
  },
  {
    step: "02",
    tag: "Positioning",
    phase: "Editorial Curation",
    title: "Editorial Staging & Floor-Plan Clarity",
    summary:
      "Curated architectural photography, refined floor-plan presentation, and compelling asset storytelling that command attention from serious buyers.",
    detail:
      "High-value villas, penthouses, and corporate plates are presented as architectural case studies—never diluted on crowded classified portals.",
    deliverable: "Architectural Asset Monograph & Floor-Plan Pack",
    image: "/images/residential-sanctuary.jpg",
    imageAlt: "Editorial architectural staging of a sky residence interior",
    icon: Camera,
  },
  {
    step: "03",
    tag: "Buyer Placement",
    phase: "Discreet Circulation",
    title: "Qualified HNI & Family-Office Outreach",
    summary:
      "Discreet circulation to pre-screened domestic, NRI, and institutional buyers—eliminating unvetted walk-ins.",
    detail:
      "Every private viewing is escorted and preceded by financial and requirement qualification to protect owner privacy and transaction momentum.",
    deliverable: "Curated Private Viewings & Buyer Screening",
    image: "/images/hero-architecture.jpg",
    imageAlt: "Modern luxury facade curated for qualified capital",
    icon: Users,
  },
  {
    step: "04",
    tag: "Closing",
    phase: "Mandate Execution",
    title: "Title, RERA & Closing Stewardship",
    summary:
      "Structured negotiation, documentation diligence, and coordinated handover through closing.",
    detail:
      "From term-sheet structuring and GUJRERA / title verification coordination with legal counsel to seamless final possession, every milestone stays tracked.",
    deliverable: "End-to-End Documentation & Handover Oversight",
    image: "/images/commercial-tower.jpg",
    imageAlt: "Structured commercial and residential closing stewardship",
    icon: CheckCircle2,
  },
] as const;

export function SellerJourneySection() {
  const { effectsDisabled, scrollTo } = useImmersive();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [maxShiftPx, setMaxShiftPx] = useState(0);

  const trackRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    const raf = window.requestAnimationFrame(check);
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", check);
    };
  }, []);

  const horizontalActive = isDesktop && !effectsDisabled;

  // Measure exact horizontal scroll distance across strip width dynamically
  useEffect(() => {
    if (!horizontalActive) return;
    const viewport = viewportRef.current;
    const strip = stripRef.current;
    if (!viewport || !strip) return;

    const measure = () => {
      const next = Math.max(0, strip.scrollWidth - viewport.clientWidth);
      setMaxShiftPx(next);
    };

    const raf = window.requestAnimationFrame(measure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(viewport);
    ro?.observe(strip);

    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [horizontalActive]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 30,
    mass: 0.25,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (!horizontalActive) return;
    const clamped = Math.min(0.999, Math.max(0, latest));
    const idx = Math.min(
      SELLER_JOURNEY_STEPS.length - 1,
      Math.floor(clamped * SELLER_JOURNEY_STEPS.length)
    );
    setActiveIndex(idx);
  });

  const stripX = useTransform(smoothProgress, [0.03, 0.96], [0, -maxShiftPx]);
  const railScaleX = useTransform(smoothProgress, [0.03, 0.96], [0.06, 1]);
  const compassRotate = useTransform(smoothProgress, [0, 1], [0, 270]);
  const imageParallaxX = useTransform(smoothProgress, [0, 1], [-14, 14]);

  const handleStageJump = (idx: number) => {
    setActiveIndex(idx);
    const track = trackRef.current;
    if (!track || !horizontalActive) return;

    const rect = track.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const fraction = idx / (SELLER_JOURNEY_STEPS.length - 1);
    const targetY = docTop + scrollable * (0.04 + fraction * 0.9);
    scrollTo(targetY);
  };

  return (
    <section
      ref={trackRef}
      id="seller-advisory"
      aria-label="Seller disposition journey"
      className={cn(
        "relative border-b border-black/10 bg-surface text-brand-black",
        horizontalActive ? "h-[330dvh]" : "py-20 md:py-28"
      )}
    >
      <div
        className={cn(
          horizontalActive
            ? "sticky top-0 flex h-dvh min-h-[680px] flex-col justify-between overflow-hidden pt-24 pb-8 sm:pt-28 lg:pb-10"
            : "relative"
        )}
      >
        {/* Top Stationary Architectural Editorial Header & Progress Survey Bar */}
        <div className="mx-auto w-full max-w-[1360px] shrink-0 px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <Eyebrow index="03" className="mb-3">
                For Property Owners &amp; Sellers
              </Eyebrow>
              <h2 className="font-editorial text-3xl font-medium leading-[1.08] tracking-tight text-brand-black sm:text-4xl lg:text-[2.85rem]">
                <SplitTextReveal>
                  Position Your Asset Before{" "}
                  <span className="italic text-brand-orange-ink">
                    Qualified Capital.
                  </span>
                </SplitTextReveal>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PremiumButton
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                variant="primary"
                size="md"
                sheen
              >
                <span>Request Private Valuation</span>
                <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
              </PremiumButton>
              <PremiumButton
                href="/services#exclusive-mandates-selling"
                variant="outline"
                size="md"
              >
                <span>Mandate Scope</span>
                <ArrowRight className="arrow-r h-4 w-4" aria-hidden="true" />
              </PremiumButton>
            </div>
          </div>

          {/* Interactive Horizon Milestone Bar */}
          {horizontalActive && (
            <div className="mt-6">
              <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-black/10">
                <motion.div
                  style={{ scaleX: railScaleX, transformOrigin: "0% 50%" }}
                  className="h-full w-full bg-brand-orange"
                />
              </div>

              <div className="mt-3 grid grid-cols-4 gap-3">
                {SELLER_JOURNEY_STEPS.map((item, idx) => {
                  const isCurrent = idx === activeIndex;
                  const isPast = idx < activeIndex;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => handleStageJump(idx)}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "group flex items-center justify-between gap-2 rounded-[2px] border px-3.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
                        isCurrent
                          ? "border-brand-orange bg-obsidian text-white"
                          : isPast
                          ? "border-brand-orange/35 bg-canvas text-brand-black"
                          : "border-black/10 bg-white text-slate hover:border-black/30 hover:text-brand-black"
                      )}
                    >
                      <div className="min-w-0">
                        <span
                          className={cn(
                            "tabular-nums block text-[9px] font-semibold uppercase tracking-[0.2em]",
                            isCurrent ? "text-brand-orange" : "text-brand-orange-ink"
                          )}
                        >
                          Stage {item.step}
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold">
                          {item.tag}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                          isCurrent
                            ? "bg-brand-orange"
                            : isPast
                            ? "bg-brand-orange/60"
                            : "bg-black/20"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Centerpiece: Scroll-Scrubbed Horizontal Architectural Monograph Runway (Desktop) */}
        {horizontalActive ? (
          <div ref={viewportRef} className="relative mt-5 min-h-0 w-full flex-1 overflow-hidden">
            <motion.div
              ref={stripRef}
              style={{ x: stripX }}
              className="flex h-full items-center gap-8 pl-[max(3rem,calc(50vw-680px+3rem))] pr-12"
            >
              {SELLER_JOURNEY_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={item.step}
                    data-cursor="explore"
                    className={cn(
                      "grid h-full max-h-[min(455px,100%)] w-[78vw] max-w-[960px] shrink-0 overflow-hidden rounded-[4px] border bg-white transition-[border-color,box-shadow] duration-500 lg:grid-cols-12",
                      isActive
                        ? "border-brand-orange/75 shadow-[0_28px_70px_-24px_rgba(10,10,10,0.22)]"
                        : "border-black/12 shadow-[0_14px_38px_-22px_rgba(10,10,10,0.12)]"
                    )}
                  >
                    {/* Left Visual Film Frame with Parallax */}
                    <div className="relative h-full overflow-hidden bg-obsidian lg:col-span-6">
                      <motion.div
                        style={{ x: imageParallaxX, scale: 1.09 }}
                        className="relative h-full w-full"
                      >
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          sizes="520px"
                          className="object-cover"
                        />
                      </motion.div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/28 to-obsidian/15"
                      />
                      <span
                        aria-hidden="true"
                        className="tabular-nums pointer-events-none absolute right-5 top-4 font-editorial text-7xl font-medium leading-none text-white/22"
                      >
                        {item.step}
                      </span>
                      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                            {item.phase}
                          </span>
                          <div className="mt-1 font-editorial text-xl font-medium text-white">
                            {item.deliverable}
                          </div>
                        </div>
                        <motion.div
                          style={{ rotate: compassRotate }}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-obsidian/70 backdrop-blur-md"
                        >
                          <Compass className="h-4 w-4 text-ember" aria-hidden="true" />
                        </motion.div>
                      </div>
                    </div>

                    {/* Right Architectural Monograph Typography */}
                    <div className="flex flex-col justify-between bg-canvas/38 p-8 lg:col-span-6 lg:p-10">
                      <div>
                        <div className="flex items-center justify-between border-b border-black/10 pb-4">
                          <div className="flex items-baseline gap-3">
                            <span className="tabular-nums font-editorial text-4xl font-medium leading-none text-brand-orange-ink">
                              {item.step}
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate">
                              {item.tag}
                            </span>
                          </div>
                          <div className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-brand-orange/35 bg-white text-brand-orange-ink">
                            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                          </div>
                        </div>

                        <h3 className="mt-6 font-editorial text-3xl font-medium leading-tight tracking-tight text-brand-black">
                          {item.title}
                        </h3>
                        <p className="mt-4 text-sm leading-relaxed text-brand-black/88 sm:text-base">
                          {item.summary}
                        </p>
                        <p className="mt-3 text-xs leading-relaxed text-slate sm:text-sm">
                          {item.detail}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em]">
                        <span className="text-brand-orange-ink">
                          Output: {item.deliverable}
                        </span>
                        <span className="tabular-nums text-slate">
                          {item.step} / 0{SELLER_JOURNEY_STEPS.length}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
              {/* Right end breathing spacer so last card lands inside 1360 container padding */}
              <div aria-hidden="true" className="w-8 shrink-0 lg:w-16" />
            </motion.div>
          </div>
        ) : (
          /* Mobile / Tablet Touch-Native Snap Cards OR Static Grid when Reduced Effects Active */
          <div className="mx-auto mt-10 w-full max-w-[1360px] px-5 sm:px-8">
            <div
              className={cn(
                effectsDisabled
                  ? "grid gap-6 md:grid-cols-2"
                  : "flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 [scrollbar-width:none]"
              )}
            >
              {SELLER_JOURNEY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-[4px] border border-black/12 bg-white shadow-[0_14px_34px_-22px_rgba(10,10,10,0.16)]",
                      !effectsDisabled && "w-[86vw] max-w-md shrink-0 snap-center"
                    )}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        sizes="(max-width: 768px) 88vw, 46vw"
                        className="object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/20 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                            {item.step} &bull; {item.tag}
                          </span>
                          <div className="mt-0.5 font-editorial text-lg font-medium">
                            {item.deliverable}
                          </div>
                        </div>
                        <Icon className="h-4 w-4 text-ember" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-editorial text-2xl font-medium text-brand-black">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-brand-black/85">
                          {item.summary}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
