import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MOCK_BLOG_POSTS } from "@/data/mockData";
import { getBlogPostBySlug } from "@/services/api";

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
    <article className="bg-canvas pt-28 pb-20 md:pt-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate hover:text-brand-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Journal</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-widest text-brand-orange-ink">
          <span>{post.category}</span>
          <span className="text-slate">&bull;</span>
          <span className="font-medium text-slate">{post.readTime}</span>
          <span className="text-slate">&bull;</span>
          <span className="font-medium text-slate">{post.publishedAt}</span>
        </div>

        <h1 className="mt-4 font-editorial text-4xl font-medium leading-tight tracking-tight text-brand-black sm:text-5xl">
          {post.title}
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-slate">{post.excerpt}</p>

        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-black/10">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
          />
        </div>

        <div className="mt-12 space-y-8 border-t border-black/12 pt-10">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-editorial text-2xl font-medium text-brand-black sm:text-3xl">
                {section.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-brand-black/85">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="editorial-card mt-14 flex flex-col gap-4 rounded-2xl p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-editorial text-2xl text-brand-black">
              Discuss Your Ahmedabad Real Estate Objectives
            </h3>
            <p className="mt-1 text-sm text-slate">
              Speak directly with our advisory desk for tailored guidance.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-brand-orange-btn px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-black"
          >
            Contact Advisory
          </Link>
        </div>
      </div>
    </article>
  );
}
