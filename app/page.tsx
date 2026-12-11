import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Home,
  KeyRound,
  TrendingUp,
  ShieldCheck,
  Compass,
  FileCheck2,
  MapPin,
} from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { PersistentNoirBackdrop } from "@/components/home/PersistentNoirBackdrop";
import { FeaturedPropertiesSection } from "@/components/home/FeaturedPropertiesSection";
import { AhmedabadCorridorExplorer } from "@/components/home/AhmedabadCorridorExplorer";
import { SellerJourneySection } from "@/components/home/SellerJourneySection";
import { SmartAdvisoryTools } from "@/components/home/SmartAdvisoryTools";
import { BuilderPartnersCarousel } from "@/components/home/BuilderPartnersCarousel";
import { ArchitecturalMarquee } from "@/components/shared/ArchitecturalMarquee";
import {
  RouteTransitionSurface,
  SharedElementTransition,
} from "@/components/shared/RouteTransition";
import { DistortionImage } from "@/components/shared/DistortionImage";
import { SectionHeader } from "@/components/shared/SectionHeader";
import {
  Container,
  Eyebrow,
  Hairline,
  Section,
} from "@/components/shared/Primitives";
import {
  ClipPathWipe,
  CountUpMetric,
  ImageClipReveal,
  StaggerContainer,
} from "@/components/shared/MotionPrimitives";
import { PremiumButton } from "@/components/shared/PremiumButton";
import {
  MOCK_PROPERTIES,
  MOCK_PROJECTS,
  AHMEDABAD_LOCALITIES,
  PARTNER_PLACEHOLDERS,
  TESTIMONIAL_PLACEHOLDERS,
  ADVISORY_SERVICES,
} from "@/data/mockData";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  {
    index: "01",
    title: "Sell With Shreeji",
    desc: "Exclusive seller mandates, architectural presentation, and qualified HNI buyer placement.",
    href: "/contact?interest=Asset+Disposition+%2F+Selling",
    icon: TrendingUp,
    featured: true,
  },
  {
    index: "02",
    title: "Residential Sanctuaries",
    desc: "Sky residences, penthouses, and independent courtyard villas across West Ahmedabad.",
    href: "/properties/residential",
    icon: Home,
    featured: false,
  },
  {
    index: "03",
    title: "Grade-A Commercial",
    desc: "Grade-A corporate offices and flagship retail along SG Highway & GIFT corridor.",
    href: "/properties/commercial",
    icon: Building2,
    featured: false,
  },
  {
    index: "04",
    title: "Executive Leasing",
    desc: "Turnkey residences curated for corporate leadership, NRIs, and families.",
    href: "/properties?purpose=rent",
    icon: KeyRound,
    featured: false,
  },
];

const ADVANTAGES = [
  {
    index: "01",
    title: "Architectural Curation",
    desc: "Evaluated for natural light, spatial flow, acoustic privacy, and lasting build quality.",
    icon: Compass,
  },
  {
    index: "02",
    title: "RERA & Title Diligence",
    desc: "Structured verification of GUJRERA records, approved plans, and developer track records.",
    icon: FileCheck2,
  },
  {
    index: "03",
    title: "Micro-Market Depth",
    desc: "Hyper-local intelligence across SBR, Ambli–Bopal, Prahlad Nagar, and GIFT corridors.",
    icon: MapPin,
  },
  {
    index: "04",
    title: "Discreet Private Desk",
    desc: "Confidential representation for property owners, family offices, NRIs, and corporates.",
    icon: ShieldCheck,
  },
];

const MARQUEE_ITEMS = [
  ...AHMEDABAD_LOCALITIES.map((loc, idx) => ({
    id: loc.id,
    label: loc.name,
    meta: `0${idx + 1} · ${loc.corridor}`,
  })),
  {
    id: "practice-rera",
    label: "GUJRERA Due Diligence",
    meta: "Private Advisory",
  },
  {
    id: "practice-south-bopal",
    label: "South Bopal Advisory Desk",
    meta: "Ahmedabad, Gujarat",
  },
];

export default function HomePage() {
  const featuredProperties = MOCK_PROPERTIES.filter((p) => p.featured);

  return (
    <RouteTransitionSurface>
      <div className="relative bg-obsidian text-brand-black">
      {/* Persistent WebGL Architectural Monolith (active below hero, idle-mounted) */}
      <PersistentNoirBackdrop />

      {/* 01. Monumental Scroll-Driven 3D Hero Transformation */}
      <HeroSection />

      {/* 02. Scroll-Velocity Reactive Corridors & Trust Strip */}
      <div className="relative z-10">
        <ArchitecturalMarquee items={MARQUEE_ITEMS} tone="dark" />
      </div>

      {/* 03. Featured Properties — Editorial Showcase (Warm Limestone) */}
      <ClipPathWipe className="relative z-10">
        <Section tone="ivory" spacing="editorial" hairlineBottom className="bg-canvas/96">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              index="01"
              eyebrow="Curated Showcase"
              title={
                <>
                  Featured Residences &amp;{" "}
                  <span className="italic text-brand-orange-ink">
                    Commercial Spaces
                  </span>
                </>
              }
              description="Illustrative portfolio demonstrating how Shreeji Realtors positions residential and commercial mandates."
            />
            <PremiumButton
              href="/properties"
              variant="outline"
              size="md"
              className="self-start md:self-auto"
            >
              <span>View All Properties</span>
              <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
            </PremiumButton>
          </div>

          <FeaturedPropertiesSection initialProperties={featuredProperties} />
        </Container>
      </Section>
      </ClipPathWipe>

      {/* 04. Landmark Projects — Dark Split-Screen Sticky Showcase (Obsidian) */}
      <ClipPathWipe className="relative z-10">
      <Section
        tone="noir"
        spacing="editorial"
        grid
        grain
        glow="top-right"
        hairlineBottom
        className="bg-obsidian/92"
      >
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Sticky Dossier */}
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <SectionHeader
                index="02"
                tone="dark"
                eyebrow="Landmark Developments"
                title={
                  <>
                    Featured{" "}
                    <span className="italic text-brand-orange">Ahmedabad</span>{" "}
                    Projects
                  </>
                }
                description="Explore flagship residential enclaves and commercial landmarks across Ahmedabad's premier corridors."
              />

              <Hairline tone="dark" className="my-8" />

              <dl className="grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
                    Showcase Projects
                  </dt>
                  <dd className="mt-1 font-editorial text-4xl font-medium text-white">
                    <CountUpMetric value={MOCK_PROJECTS.length} padZero />
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-light">
                    Corridors Mapped
                  </dt>
                  <dd className="mt-1 font-editorial text-4xl font-medium text-ember">
                    <CountUpMetric value={AHMEDABAD_LOCALITIES.length} padZero />
                  </dd>
                </div>
              </dl>

              <div className="mt-9">
                <PremiumButton href="/projects" variant="ghost-orange" size="md">
                  <span>All Projects</span>
                  <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
                </PremiumButton>
              </div>
            </div>

            {/* Right Immersive Numbered Project Stack */}
            <div className="space-y-10 lg:col-span-8">
              {MOCK_PROJECTS.map((project, idx) => (
                <article
                  key={project.id}
                  data-cursor="explore"
                  className="editorial-card-dark hover-lift group overflow-hidden rounded-[4px]"
                >
                  <ImageClipReveal className="hover-zoom hover-sheen relative aspect-[16/9] w-full overflow-hidden bg-obsidian">
                    <SharedElementTransition name={`project-hero-${project.slug}`}>
                      <div className="relative h-full w-full">
                        <DistortionImage
                          src={project.heroImage}
                          alt={project.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 62vw"
                          className="h-full w-full"
                        />
                      </div>
                    </SharedElementTransition>
                    <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent opacity-90 group-hover:opacity-100" />
                    <div className="absolute left-5 top-5 z-10 flex items-center gap-3">
                      <span className="rounded-full bg-brand-orange-btn px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                        {project.type}
                      </span>
                      <span className="rounded-full border border-white/25 bg-obsidian/70 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
                        {project.status}
                      </span>
                    </div>
                    <span className="tabular-nums pointer-events-none absolute bottom-4 right-5 z-10 font-editorial text-5xl font-medium leading-none text-white/25 sm:text-6xl">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </ImageClipReveal>

                  <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{project.locality}</span>
                    </div>

                    <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div>
                        <h3 className="hover-title-dark font-editorial text-3xl font-medium tracking-tight text-white sm:text-4xl">
                          <Link
                            href={`/projects/${project.slug}`}
                            transitionTypes={["nav-forward"]}
                          >
                            {project.name}
                          </Link>
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-light">
                          {project.tagline}
                        </p>
                      </div>
                      <Link
                        href={`/projects/${project.slug}`}
                        transitionTypes={["nav-forward"]}
                        className="link-arrow inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange transition-colors hover:text-white focus-visible:text-white"
                      >
                        <span className="link-underline">Explore Project</span>
                        <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-6 border-t border-white/12 pt-5 text-xs">
                      <div>
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-light">
                          Configurations
                        </span>
                        <span className="mt-1 block font-medium text-white">
                          {project.configurations}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-light">
                          Area Range
                        </span>
                        <span className="mt-1 block tabular-nums font-medium text-white">
                          {project.areaRange}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </Section>
      </ClipPathWipe>

      {/* 05. Pinned 4-Step Seller Journey Storytelling (Warm White) */}
      <div className="relative z-10">
        <SellerJourneySection />
      </div>

      {/* 06. Asymmetric Practice Bento & The Advisory Standard (Layered Charcoal) */}
      <ClipPathWipe className="relative z-10">
      <Section tone="charcoal" spacing="editorial" grid hairlineBottom className="bg-brand-black-soft/92">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              index="04"
              tone="dark"
              eyebrow="The Advisory Practice"
              title={
                <>
                  Why Discerning Owners &amp; Buyers{" "}
                  <span className="italic text-brand-orange">Choose Shreeji</span>
                </>
              }
            />
            <PremiumButton href="/services" variant="outline-dark" size="md">
              <span>All {ADVISORY_SERVICES.length} Practices</span>
              <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
            </PremiumButton>
          </div>

          {/* Asymmetric Bento Grid of Categories */}
          <StaggerContainer className="mt-12 grid gap-5 lg:grid-cols-12">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.title}
                  href={cat.href}
                  data-stagger-item
                  className={cn(
                    "editorial-card-dark hover-lift group flex flex-col justify-between rounded-[4px] p-7 sm:p-8",
                    cat.featured ? "lg:col-span-6 border-brand-orange/35" : "lg:col-span-2"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="tabular-nums font-editorial text-2xl text-ember">
                        {cat.index}
                      </span>
                      <div className="hover-icon-box flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 bg-white/5 text-brand-orange">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h3
                      className={cn(
                        "hover-title-dark mt-6 font-editorial font-medium text-white",
                        cat.featured ? "text-3xl sm:text-4xl" : "text-2xl"
                      )}
                    >
                      {cat.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-light">
                      {cat.desc}
                    </p>
                  </div>
                  <div className="mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
                    <span className="link-underline">Explore</span>
                    <ArrowRight className="arrow-r h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </StaggerContainer>

          {/* Architectural Hairline Pillars */}
          <div className="mt-14 grid gap-px overflow-hidden rounded-[4px] border border-white/12 bg-white/12 sm:grid-cols-2 lg:grid-cols-4">
            {ADVANTAGES.map((adv) => {
              const Icon = adv.icon;
              return (
                <div
                  key={adv.title}
                  className="group flex flex-col justify-between bg-brand-black-soft p-7 transition-colors hover:bg-surface-elevated"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                        {adv.index}
                      </span>
                      <Icon className="h-4 w-4 text-ember" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-editorial text-2xl font-medium text-white">
                      {adv.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-light">
                      {adv.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>
      </ClipPathWipe>

      {/* 07. Signature Ahmedabad Corridors — Real Google Map Explorer (Warm Limestone) */}
      <ClipPathWipe className="relative z-10">
      <Section tone="ivory" spacing="editorial" hairlineBottom className="bg-canvas/96">
        <Container>
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              index="05"
              eyebrow="Ahmedabad Corridors"
              title="Interactive Corridor Explorer"
              description="Explore Ahmedabad's premier residential and commercial corridors directly on Google Maps and inspect curated listings across every highlighted belt."
            />
            <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-slate">
              0{AHMEDABAD_LOCALITIES.length} Active Corridors
            </span>
          </div>

          <AhmedabadCorridorExplorer
            localities={AHMEDABAD_LOCALITIES}
            properties={MOCK_PROPERTIES}
          />
        </Container>
      </Section>
      </ClipPathWipe>

      {/* 07B. Smart Advisory Suite — EMI Planner & Budget Matcher (Obsidian) */}
      <Section tone="noir" spacing="editorial" hairlineBottom className="relative z-10 bg-obsidian/96">
        <Container>
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              index="06"
              tone="dark"
              eyebrow="Smart Acquisition Tools"
              title="Financing & Portfolio Matcher"
              description="Model monthly outlays and dynamically match curated Ahmedabad residences to your acquisition tier."
            />
            <PremiumButton href="/3d-experience" variant="ghost-orange" size="sm">
              <span>Launch 3D &amp; 360° Studio</span>
              <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
            </PremiumButton>
          </div>

          <SmartAdvisoryTools properties={MOCK_PROPERTIES} />
        </Container>
      </Section>

      {/* 08. Builder Partners & Client Reflections (Warm White) */}
      <ClipPathWipe className="relative z-10">
      <Section tone="white" spacing="editorial" hairlineBottom>
        <Container className="space-y-24">
          <div>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                index="07"
                eyebrow="Developer Network"
                title="Builder Partners"
                description="Reserved for verified Ahmedabad developer alliances."
              />
              <Link
                href="/partners"
                className="link-arrow inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink"
              >
                <span className="link-underline">View Partners</span>
                <ArrowRight className="arrow-r h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10">
              <BuilderPartnersCarousel partners={PARTNER_PLACEHOLDERS} />
            </div>
          </div>

          <Hairline />

          <div>
            <SectionHeader
              index="08"
              eyebrow="Client Reflections"
              title="Verified Testimonials"
              description="Client endorsements are published after backend verification."
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIAL_PLACEHOLDERS.map((item, idx) => (
                <blockquote
                  key={item.id}
                  className="editorial-card hover-lift flex flex-col justify-between rounded-[4px] p-7 sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-black/10 pb-4">
                      <span
                        aria-hidden="true"
                        className="font-editorial text-4xl leading-none text-brand-orange-ink"
                      >
                        &ldquo;
                      </span>
                      <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.22em] text-slate">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-5 font-editorial text-lg italic leading-relaxed text-brand-black">
                      {item.quote}
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-black/10 pt-4">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                      {item.clientLabel}
                    </div>
                    <div className="mt-1 text-xs text-slate">{item.context}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </Container>
      </Section>
      </ClipPathWipe>

      {/* 09. Closing Cinematic Private Advisory & Seller CTA (Obsidian) */}
      <section className="noir-grain relative z-10 overflow-hidden bg-obsidian/92 py-24 text-white md:py-32">
        <Image
          src="/images/hero-architecture.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/88 to-obsidian/65"
        />
        <div
          className="pointer-events-none absolute -right-12 top-0 h-96 w-96 rounded-full bg-brand-orange/18 blur-[140px]"
          aria-hidden="true"
        />

        <Container className="relative z-10">
          <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <Eyebrow tone="dark" className="mb-5">
                Private Advisory &amp; Seller Desk
              </Eyebrow>
              <h2 className="text-display-section text-white">
                Planning to Sell, Lease, or Acquire{" "}
                <span className="italic text-brand-orange">in Ahmedabad?</span>
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-light sm:text-base">
                Connect with our South Bopal advisory desk for confidential
                property valuations, exclusive disposition mandates, or curated
                private viewings.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <PremiumButton
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                variant="primary-dark"
                size="lg"
                sheen
              >
                <span>Request Seller Valuation</span>
                <ArrowUpRight className="arrow-tr h-4 w-4" aria-hidden="true" />
              </PremiumButton>
              <PremiumButton
                href="/contact"
                variant="outline-dark"
                size="lg"
              >
                <span>Book Consultation</span>
              </PremiumButton>
            </div>
          </div>
        </Container>
      </section>
      </div>
    </RouteTransitionSurface>
  );
}
