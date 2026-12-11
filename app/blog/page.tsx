import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { RouteTransitionSurface } from "@/components/shared/RouteTransition";
import { Container, Section } from "@/components/shared/Primitives";
import { MOCK_BLOG_POSTS } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Journal & Insights",
  description:
    "Architectural perspectives, Ahmedabad micro-market briefs, and real estate advisory guides from Shreeji Realtors.",
};

export default function BlogPage() {
  const [leadPost, ...restPosts] = MOCK_BLOG_POSTS;

  return (
    <RouteTransitionSurface>
      <PageHero
        index="06"
        eyebrow="Market Journal"
        title={
          <>
            Insights &amp;{" "}
            <span className="italic text-brand-orange">
              Architectural Perspectives
            </span>
          </>
        }
        description="Editorial commentary on Ahmedabad's residential corridors, commercial spaces, and real estate due diligence."
        breadcrumbs={[{ label: "Blog" }]}
        backgroundImage="/images/ahmedabad-courtyard.jpg"
      />

      <Section tone="ivory" spacing="editorial">
        <Container className="space-y-10">
          {leadPost && (
            <article className="editorial-card hover-lift group grid overflow-hidden rounded-[4px] lg:grid-cols-12">
              <div className="hover-zoom hover-sheen relative aspect-[16/10] overflow-hidden bg-brand-black-soft lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
                <Image
                  src={leadPost.image}
                  alt={leadPost.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-80 group-hover:opacity-100" />
              </div>
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-orange-ink">
                    <span>{leadPost.category}</span>
                    <span className="font-medium text-slate">{leadPost.readTime}</span>
                  </div>
                  <h2 className="hover-title mt-4 font-editorial text-3xl font-medium leading-tight text-brand-black sm:text-4xl">
                    <Link href={`/blog/${leadPost.slug}`}>{leadPost.title}</Link>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate sm:text-base">
                    {leadPost.excerpt}
                  </p>
                </div>
                <Link
                  href={`/blog/${leadPost.slug}`}
                  className="link-arrow mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-black transition-colors hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
                >
                  <span className="link-underline">Read Article</span>
                  <ArrowRight className="arrow-r h-3.5 w-3.5 text-brand-orange-ink" aria-hidden="true" />
                </Link>
              </div>
            </article>
          )}

          <div className="grid gap-8 md:grid-cols-2">
            {restPosts.map((post) => (
              <article
                key={post.id}
                className="editorial-card hover-lift group flex flex-col overflow-hidden rounded-[4px]"
              >
                <div className="hover-zoom hover-sheen relative aspect-[16/10] overflow-hidden bg-brand-black-soft">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/45 via-transparent to-transparent opacity-75 group-hover:opacity-95" />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange-ink">
                    <span>{post.category}</span>
                    <span className="font-medium text-slate">{post.readTime}</span>
                  </div>
                  <h2 className="hover-title mt-3 font-editorial text-2xl font-medium leading-snug text-brand-black sm:text-3xl">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate">
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="link-arrow mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-black transition-colors hover:text-brand-orange-ink focus-visible:text-brand-orange-ink"
                  >
                    <span className="link-underline">Read Article</span>
                    <ArrowRight className="arrow-r h-3.5 w-3.5 text-brand-orange-ink" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>
    </RouteTransitionSurface>
  );
}
