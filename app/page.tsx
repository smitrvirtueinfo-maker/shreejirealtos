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
  Box,
  Camera,
  Users,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedPropertiesSection } from "@/components/home/FeaturedPropertiesSection";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { EditorialReveal, StaggerContainer } from "@/components/shared/MotionPrimitives";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { BuilderPartnersCarousel } from "@/components/home/BuilderPartnersCarousel";
import {
  MOCK_PROPERTIES,
  MOCK_PROJECTS,
  AHMEDABAD_LOCALITIES,
  PARTNER_PLACEHOLDERS,
  TESTIMONIAL_PLACEHOLDERS,
  MOCK_BLOG_POSTS,
} from "@/data/mockData";

const CATEGORIES = [
  {
    title: "Sell With Shreeji",
    desc: "Exclusive seller mandates, architectural presentation, and qualified HNI buyer placement.",
    href: "/contact?interest=Asset+Disposition+%2F+Selling",
    icon: TrendingUp,
  },
  {
    title: "Residential Sanctuaries",
    desc: "Sky residences, penthouses, and independent courtyard villas across West Ahmedabad.",
    href: "/properties/residential",
    icon: Home,
  },
  {
    title: "Grade-A Commercial",
    desc: "Grade-A corporate offices and flagship retail along SG Highway & GIFT corridor.",
    href: "/properties/commercial",
    icon: Building2,
  },
  {
    title: "Executive Leasing",
    desc: "Turnkey residences curated for corporate leadership, NRIs, and families.",
    href: "/properties?purpose=rent",
    icon: KeyRound,
  },
];

const SELLER_STEPS = [
  {
    step: "01",
    title: "Micro-Market Valuation & Positioning",
    desc: "Data-backed pricing benchmarks across Ambli–Bopal, SBR, Thaltej, and SG Highway—avoiding underpricing or stale portal exposure.",
    icon: BarChart3,
  },
  {
    step: "02",
    title: "Editorial Staging & 360° 3D Twin",
    desc: "Curated architectural photography, floor-plan clarity, and interactive 3D walkthroughs that command attention from serious buyers.",
    icon: Camera,
  },
  {
    step: "03",
    title: "Qualified HNI & Family-Office Outreach",
    desc: "Discreet circulation to pre-screened domestic, NRI, and institutional buyers—eliminating unvetted walk-ins.",
    icon: Users,
  },
  {
    step: "04",
    title: "Title, RERA & Closing Stewardship",
    desc: "Structured negotiation, documentation diligence, and coordinated handover through closing.",
    icon: CheckCircle2,
  },
];

const ADVANTAGES = [
  {
    title: "Architectural Curation",
    desc: "Evaluated for natural light, spatial flow, acoustic privacy, and lasting build quality.",
    icon: Compass,
  },
  {
    title: "RERA & Title Diligence",
    desc: "Structured verification of GUJRERA records, approved plans, and developer track records.",
    icon: FileCheck2,
  },
  {
    title: "Micro-Market Depth",
    desc: "Hyper-local intelligence across SBR, Ambli–Bopal, Prahlad Nagar, and GIFT corridors.",
    icon: MapPin,
  },
  {
    title: "Discreet Private Desk",
    desc: "Confidential representation for property owners, family offices, NRIs, and corporates.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const featuredProperties = MOCK_PROPERTIES.filter((p) => p.featured);

  return (
    <div className="bg-white text-brand-black">
      <HeroSection />

      {/* Band 1: Signature Property Seller Mandate Showcase (Pure Black Contrast Band) */}
      <section
        id="seller-advisory"
        className="relative overflow-hidden border-y border-brand-orange/35 bg-brand-black py-20 text-white md:py-28"
      >
        <div
          className="bg-arch-grid-dark pointer-events-none absolute inset-0 opacity-65"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-5">
              <SectionHeader
                tone="dark"
                eyebrow="For Property Owners & Sellers"
                title="Position Your Asset Before Qualified Capital."
                description="High-value villas, penthouses, and commercial properties deserve curated architectural storytelling—not crowded classified listings."
              />
              <p className="mt-5 text-sm leading-relaxed text-slate-light sm:text-base">
                As your dedicated disposition advisor in Ahmedabad, Shreeji
                Realtors manages valuation benchmarking, 3D visual presentation,
                private buyer qualification, and closing coordination under a
                single confidential mandate.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/contact?interest=Asset+Disposition+%2F+Selling"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-orange-btn px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-brand-black"
                >
                  <span>Request Private Valuation</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/services#exclusive-mandates-selling"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-brand-orange hover:text-brand-orange"
                >
                  <span>Seller Mandate Scope</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </EditorialReveal>

            <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {SELLER_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    data-stagger-item
                    className="editorial-card-dark flex flex-col justify-between rounded-2xl p-6 sm:p-7 hover:border-brand-orange/60 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-editorial text-2xl font-semibold text-brand-orange">
                          {item.step}
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-orange/45 bg-brand-orange/15 text-brand-orange">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      </div>
                      <h3 className="mt-5 font-editorial text-2xl font-medium text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-light">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* Band 2: Advisory & Property Categories (Crisp Light Grey Canvas Band) */}
      <section className="border-b border-black/10 bg-canvas py-16 md:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.title}
                  href={cat.href}
                  data-stagger-item
                  className="editorial-card group flex flex-col justify-between rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/70 hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.16)]"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange-ink">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-5 font-editorial text-2xl font-medium text-brand-black transition-colors group-hover:text-brand-orange-ink">
                      {cat.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate">
                      {cat.desc}
                    </p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-orange-ink">
                    <span>Explore</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* Band 3: Featured Properties (Pure White Band) */}
      <section className="relative bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              eyebrow="Curated Showcase"
              title="Featured Residences & Commercial Spaces"
              description="Illustrative portfolio demonstrating how Shreeji Realtors positions residential and commercial mandates."
            />
            <Link
              href="/properties"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-black/20 bg-canvas px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black transition-colors hover:border-brand-black hover:bg-brand-black hover:text-white md:self-auto"
            >
              <span>View All Properties</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <FeaturedPropertiesSection initialProperties={featuredProperties} />
        </div>
      </section>

      {/* Band 4: Spatial Philosophy & 3D Presentation Split (Clean Canvas Band) */}
      <section className="border-y border-black/10 bg-canvas py-20 md:py-28">
        <div className="mx-auto grid max-w-[1360px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <EditorialReveal className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.22)]">
              <Image
                src="/images/ahmedabad-courtyard.jpg"
                alt="Ahmedabad architectural courtyard residence"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-white/96 px-4 py-3 text-brand-black backdrop-blur-md">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    Immersive Seller &amp; Buyer Tooling
                  </div>
                  <div className="font-editorial text-lg font-medium">
                    Interactive 360&deg; Spatial Walkthroughs
                  </div>
                </div>
                <Box className="h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="lg:col-span-6">
            <SectionHeader
              eyebrow="Spatial Philosophy"
              title="Where Life Finds Its Address."
              description="Shreeji Realtors approaches real estate as architectural stewardship—pairing deep knowledge of Ahmedabad's neighborhoods with immersive 3D presentation."
            />
            <p className="mt-5 text-sm leading-relaxed text-slate sm:text-base">
              For sellers, high-caliber visual direction and interactive 3D
              exploration pre-qualify outstation NRI and executive buyers before
              the first physical tour. For buyers, it brings complete spatial
              clarity to every floor plan, orientation, and courtyard.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-black px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-brand-orange-btn"
              >
                <span>Our Story</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/3d-experience"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-black/20 bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black transition-colors hover:border-brand-orange hover:text-brand-orange-ink"
              >
                <Box className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                <span>Launch 3D Experience</span>
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Band 5: Featured Projects (Pure Black Contrast Band) */}
      <section className="bg-brand-black py-20 text-white md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              tone="dark"
              eyebrow="Landmark Developments"
              title="Featured Ahmedabad Projects"
              description="Select 3D View on any project to inspect gardens, interiors, floor plans, and amenities in 360°."
            />
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-brand-orange/70 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand-orange transition-colors hover:bg-brand-orange-btn hover:border-brand-orange-btn hover:text-white md:self-auto"
            >
              <span>All Projects</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <StaggerContainer className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {MOCK_PROJECTS.map((project) => (
              <ProjectCard key={project.id} project={project} tone="dark" />
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Band 6: Signature Ahmedabad Localities (Pure White Band) */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <SectionHeader
            eyebrow="Ahmedabad Corridors"
            title="Signature Localities We Serve"
            description="Deep micro-market coverage across Ahmedabad's premier residential and commercial corridors."
          />

          <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {AHMEDABAD_LOCALITIES.map((loc) => (
              <Link
                key={loc.id}
                href={`/properties?locality=${encodeURIComponent(loc.name)}`}
                data-stagger-item
                className="group relative flex min-h-[250px] flex-col justify-end overflow-hidden rounded-2xl border border-black/10 p-6 text-white shadow-sm transition-shadow hover:shadow-xl"
              >
                <Image
                  src={loc.image}
                  alt={`${loc.name} Ahmedabad`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange">
                    {loc.corridor}
                  </span>
                  <h3 className="mt-1 font-editorial text-2xl font-medium text-white">
                    {loc.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                    {loc.profile}
                  </p>
                </div>
              </Link>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Band 7: Advisory Standard, Partners & Reflections (Clean Canvas Band) */}
      <section className="border-y border-black/10 bg-canvas py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] space-y-20 px-5 sm:px-8 lg:px-12">
          <div>
            <SectionHeader
              align="center"
              eyebrow="The Advisory Standard"
              title="Why Discerning Owners & Buyers Choose Shreeji"
            />

            <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ADVANTAGES.map((adv) => {
                const Icon = adv.icon;
                return (
                  <div
                    key={adv.title}
                    data-stagger-item
                    className="editorial-card rounded-2xl p-7"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-orange/40 bg-brand-orange/10 text-brand-orange-ink">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-editorial text-2xl font-medium text-brand-black">
                      {adv.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate">
                      {adv.desc}
                    </p>
                  </div>
                );
              })}
            </StaggerContainer>
          </div>

          <div>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                eyebrow="Developer Network"
                title="Builder Partners"
                description="Reserved for verified Ahmedabad developer alliances."
              />
              <Link
                href="/partners"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange-ink hover:underline"
              >
                View Partners &rarr;
              </Link>
            </div>
            <div className="mt-8">
              <BuilderPartnersCarousel partners={PARTNER_PLACEHOLDERS} />
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow="Client Reflections"
              title="Verified Testimonials"
              description="Client endorsements are published after backend verification."
            />
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {TESTIMONIAL_PLACEHOLDERS.map((item) => (
                <blockquote
                  key={item.id}
                  className="editorial-card flex flex-col justify-between rounded-2xl p-7"
                >
                  <p className="font-editorial text-lg italic leading-relaxed text-brand-black">
                    {item.quote}
                  </p>
                  <footer className="mt-6 border-t border-black/10 pt-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-orange-ink">
                      {item.clientLabel}
                    </div>
                    <div className="mt-0.5 text-xs text-slate">{item.context}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 8: Market Journal (Pure White Band) */}
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              eyebrow="Market Journal"
              title="Insights & Architectural Perspectives"
            />
            <Link
              href="/blog"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-black/20 bg-canvas px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black transition-colors hover:bg-brand-black hover:text-white md:self-auto"
            >
              <span>Read All Articles</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {MOCK_BLOG_POSTS.map((post) => (
              <article
                key={post.id}
                className="editorial-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/70"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-canvas-alt">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-brand-orange-ink">
                    <span>{post.category}</span>
                    <span className="font-medium text-slate">{post.readTime}</span>
                  </div>
                  <h3 className="mt-3 font-editorial text-2xl font-medium leading-snug text-brand-black transition-colors group-hover:text-brand-orange-ink">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate">
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-black hover:text-brand-orange-ink"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Band 9: Closing Private Advisory & Seller CTA (Pure Black Contrast Band) */}
      <section className="relative overflow-hidden border-t border-brand-orange/35 bg-brand-black py-20 text-white md:py-24">
        <div
          className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-brand-orange/15 blur-[120px]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-orange">
              Private Advisory &amp; Seller Desk
            </span>
            <h2 className="mt-3 font-editorial text-3xl font-medium text-white sm:text-5xl">
              Planning to Sell, Lease, or Acquire in Ahmedabad?
            </h2>
            <p className="mt-4 text-base text-slate-light">
              Connect with our South Bopal advisory desk for confidential
              property valuations, exclusive disposition mandates, or curated
              private viewings.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/contact?interest=Asset+Disposition+%2F+Selling"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-orange-btn px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-brand-black"
            >
              <span>Request Seller Valuation</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-brand-orange hover:text-brand-orange"
            >
              <span>Book Consultation</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
