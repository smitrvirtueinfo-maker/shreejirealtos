import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { MOCK_BLOG_POSTS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Journal & Insights",
  description:
    "Architectural perspectives, Ahmedabad micro-market briefs, and real estate advisory guides from Shreeji Realtors.",
};

export default function BlogPage() {
  return (
    <>
      <PageHero
        eyebrow="Market Journal"
        title="Insights & Architectural Perspectives"
        description="Editorial commentary on Ahmedabad's residential corridors, commercial spaces, and real estate due diligence."
        breadcrumbs={[{ label: "Blog" }]}
      />

      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 md:grid-cols-3">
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
                  <h2 className="mt-3 font-editorial text-2xl font-medium leading-snug text-brand-black transition-colors group-hover:text-brand-orange-ink">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate">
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
    </>
  );
}
