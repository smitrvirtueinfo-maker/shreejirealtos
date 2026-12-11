import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MOCK_BLOG_POSTS } from "@/data/mockData";
import { getBlogPostBySlug } from "@/services/api";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { Container, Hairline } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";

export function generateStaticParams() {
  return MOCK_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <RouteTransitionSurface>
      <article className="bg-canvas">
      {/* Dark Architectural Editorial Header */}
      <header className="noir-grain relative overflow-hidden border-b border-white/12 bg-obsidian pt-32 pb-16 text-white md:pt-40 md:pb-20">
        <div
          aria-hidden="true"
          className="arch-grid-dark pointer-events-none absolute inset-0 opacity-70"
        />
        <Container size="narrow" className="relative z-10">
          <Link
            href="/blog"
            className="link-arrow inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange transition-colors hover:text-white focus-visible:text-white"
          >
            <ArrowLeft className="arrow-l h-3.5 w-3.5" aria-hidden="true" />
            <span className="link-underline">Back to Journal</span>
          </Link>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ember">
            <span>{post.category}</span>
            <span className="text-white/30" aria-hidden="true">/</span>
            <span className="font-medium text-slate-light">{post.readTime}</span>
            <span className="text-white/30" aria-hidden="true">/</span>
            <span className="font-medium text-slate-light">{post.publishedAt}</span>
          </div>

          <SplitTextReveal immediate>
            <h1 className="text-display-section mt-4 text-white">
              {post.title}
            </h1>
          </SplitTextReveal>

          <p className="mt-5 text-base leading-relaxed text-slate-light sm:text-lg">
            {post.excerpt}
          </p>
        </Container>
      </header>

      {/* Body */}
      <Container size="narrow" className="py-12 md:py-16">
        <div className="hover-zoom-subtle hover-sheen relative aspect-[16/9] overflow-hidden rounded-[4px] border border-black/12 bg-brand-black-soft shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)]">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
          />
        </div>

        <div className="mt-12 divide-y divide-black/12 border-y border-black/12">
          {post.sections.map((section, idx) => (
            <section key={section.heading} className="py-9">
              <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange-ink">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-2 font-editorial text-2xl font-medium text-brand-black sm:text-3xl">
                {section.heading}
              </h2>
              <p className="mt-4 text-base leading-8 text-brand-black/85">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <Hairline className="my-12" />

        <div className="editorial-card-dark hover-surface-dark relative flex flex-col gap-5 overflow-hidden rounded-[4px] p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
          />
          <div>
            <h3 className="font-editorial text-2xl font-medium text-white sm:text-3xl">
              Discuss Your Ahmedabad Real Estate Objectives
            </h3>
            <p className="mt-1.5 text-sm text-slate-light">
              Speak directly with our advisory desk for tailored guidance.
            </p>
          </div>
          <PremiumButton href="/contact" variant="primary-dark" size="md" sheen>
            Contact Advisory
          </PremiumButton>
        </div>
      </Container>
      </article>
    </RouteTransitionSurface>
  );
}
