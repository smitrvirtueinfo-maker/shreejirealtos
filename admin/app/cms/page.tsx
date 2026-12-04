"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

interface BlogRow {
  id: number;
  title: string;
  category: string;
  is_published: boolean;
}

interface TestimonialRow {
  id: number;
  client_name: string;
  context: string;
  quote: string;
  is_verified: boolean;
}

export default function AdminCmsPage() {
  const [tab, setTab] = useState<"sections" | "blogs" | "testimonials">("sections");
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);

  // Section editor
  const [heroHeadline, setHeroHeadline] = useState("Discover Spaces That Inspire Living.");
  const [heroSubtext, setHeroSubtext] = useState(
    "Explore exceptional residential and commercial properties with Shreeji Realtors."
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Blog quick create
  const [blogTitle, setBlogTitle] = useState("");
  const [blogCat, setBlogCat] = useState("Market Intelligence");
  const [blogExcerpt, setBlogExcerpt] = useState("");

  // Testimonial quick create
  const [clientName, setClientName] = useState("");
  const [context, setContext] = useState("");
  const [quote, setQuote] = useState("");

  const load = useCallback(() => {
    adminFetch<{ data: BlogRow[] }>("/admin/cms/blogs").then((r) => setBlogs(r.data)).catch(() => {});
    adminFetch<{ data: TestimonialRow[] }>("/admin/cms/testimonials")
      .then((r) => setTestimonials(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveHeroSection = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch("/admin/cms/sections/homepage_hero", {
      method: "PUT",
      body: JSON.stringify({
        group: "cms",
        value: { headline: heroHeadline, subtext: heroSubtext },
      }),
    });
    setSavedMsg("Homepage hero section published to live API.");
  };

  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch("/admin/cms/blogs", {
      method: "POST",
      body: JSON.stringify({
        title: blogTitle,
        category: blogCat,
        excerpt: blogExcerpt,
        sections: [{ heading: "Overview", body: blogExcerpt }],
        is_published: true,
      }),
    });
    setBlogTitle("");
    setBlogExcerpt("");
    load();
  };

  const createTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch("/admin/cms/testimonials", {
      method: "POST",
      body: JSON.stringify({
        client_name: clientName,
        context,
        quote,
        is_verified: true,
        is_featured: true,
      }),
    });
    setClientName("");
    setContext("");
    setQuote("");
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Public Website Content
        </span>
        <h1 className="font-editorial text-3xl font-medium">CMS Manager</h1>
      </div>

      <div className="flex gap-2 border-b border-line pb-3">
        {(["sections", "blogs", "testimonials"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
              tab === t ? "bg-gold text-[#17191B]" : "border border-line bg-surface"
            }`}
          >
            {t === "sections" ? "Hero & Sections" : t === "blogs" ? "Blog Posts" : "Testimonials"}
          </button>
        ))}
      </div>

      {savedMsg && (
        <div className="border border-gold/40 bg-gold/10 p-3 text-xs">{savedMsg}</div>
      )}

      {tab === "sections" && (
        <form onSubmit={saveHeroSection} className="max-w-2xl space-y-4 border border-line bg-surface p-6">
          <h2 className="font-editorial text-2xl">Homepage Hero Content</h2>
          <div>
            <label className="block text-xs uppercase text-muted">Headline</label>
            <input
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-muted">Supporting Text</label>
            <textarea
              rows={3}
              value={heroSubtext}
              onChange={(e) => setHeroSubtext(e.target.value)}
              className="mt-1 w-full border border-line bg-canvas p-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-gold px-5 py-2.5 text-xs font-semibold uppercase text-[#17191B]"
          >
            Publish Section
          </button>
        </form>
      )}

      {tab === "blogs" && (
        <div className="space-y-6">
          <form onSubmit={createBlog} className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end">
            <div>
              <label className="block text-xs uppercase text-muted">Article Title</label>
              <input
                required
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-muted">Category</label>
              <input
                required
                value={blogCat}
                onChange={(e) => setBlogCat(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-muted">Excerpt</label>
              <input
                required
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
            >
              <Plus className="h-4 w-4" /> Publish Post
            </button>
          </form>

          <div className="divide-y divide-line border border-line bg-surface">
            {blogs.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <div className="font-medium">{b.title}</div>
                  <div className="text-xs text-muted">{b.category}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminFetch(`/admin/cms/blogs/${b.id}`, { method: "DELETE" });
                    load();
                  }}
                  className="text-red-600 p-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "testimonials" && (
        <div className="space-y-6">
          <form onSubmit={createTestimonial} className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end">
            <div>
              <label className="block text-xs uppercase text-muted">Client Name</label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-muted">Context</label>
              <input
                required
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-muted">Quote</label>
              <input
                required
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                className="mt-1 h-10 w-full border border-line bg-canvas px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 bg-gold px-4 text-xs font-semibold uppercase text-[#17191B]"
            >
              <Plus className="h-4 w-4" /> Add Review
            </button>
          </form>

          <div className="divide-y divide-line border border-line bg-surface">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <div className="font-medium">{t.client_name}</div>
                  <div className="text-xs text-muted">{t.context} &mdash; {t.quote}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminFetch(`/admin/cms/testimonials/${t.id}`, { method: "DELETE" });
                    load();
                  }}
                  className="text-red-600 p-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
