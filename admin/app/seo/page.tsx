"use client";

import React, { useEffect, useState, useCallback } from "react";
import { adminFetch } from "@/lib/adminApi";

interface SeoRow {
  id: number;
  page_key?: string;
  slug?: string;
  meta_title?: string;
  meta_description?: string;
  canonical_url?: string;
  is_indexed: boolean;
}

export default function AdminSeoPage() {
  const [rows, setRows] = useState<SeoRow[]>([]);
  const [pageKey, setPageKey] = useState("home");
  const [slug, setSlug] = useState("/");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [isIndexed, setIsIndexed] = useState(true);
  const [saved, setSaved] = useState(false);

  const load = useCallback(() => {
    adminFetch<{ data: SeoRow[] }>("/admin/seo")
      .then((r) => setRows(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await adminFetch("/admin/seo", {
      method: "POST",
      body: JSON.stringify({
        page_key: pageKey,
        slug,
        meta_title: metaTitle,
        meta_description: metaDescription,
        canonical_url: canonicalUrl || null,
        is_indexed: isIndexed,
      }),
    });
    setSaved(true);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Search Governance
        </span>
        <h1 className="font-editorial text-3xl font-medium">SEO Manager</h1>
      </div>

      {saved && (
        <div className="border border-gold/40 bg-gold/10 p-3 text-xs">
          SEO metadata saved.
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-4 border border-line bg-surface p-6 max-w-2xl text-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs uppercase text-muted">Page Key</label>
            <input
              required
              value={pageKey}
              onChange={(e) => setPageKey(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-muted">Slug</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Meta Title</label>
          <input
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Meta Description</label>
          <textarea
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="mt-1 w-full border border-line bg-canvas p-3"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Canonical URL</label>
          <input
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={isIndexed}
            onChange={(e) => setIsIndexed(e.target.checked)}
          />
          Allow Search Engine Indexing (robots index)
        </label>
        <div>
          <button
            type="submit"
            className="bg-gold px-5 py-2.5 text-xs font-semibold uppercase text-[#17191B]"
          >
            Save SEO Metadata
          </button>
        </div>
      </form>

      <div className="divide-y divide-line border border-line bg-surface">
        {rows.map((r) => (
          <div key={r.id} className="p-4 text-xs">
            <div className="font-semibold text-sm">
              {r.page_key} ({r.slug})
            </div>
            <div className="mt-1 text-muted">{r.meta_title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
