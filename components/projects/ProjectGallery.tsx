"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { Project } from "@/types/real-estate";

export function ProjectGallery({ project }: { project: Project }) {
  const gallery =
    project.gallery.length > 0 ? project.gallery : [project.heroImage];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const openLightbox = (index: number) => {
    setActiveIndex(index);
    setIsOpen(true);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setIsOpen(false);
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, gallery.length]);

  return (
    <div className="editorial-card rounded-[4px] p-7 sm:p-9">
      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange-ink">
        02 / Visual Documentation
      </span>
      <h2 className="mt-2 font-editorial text-3xl font-medium text-brand-black sm:text-4xl">
        Architectural Gallery
      </h2>
      <p className="mt-2 text-xs text-slate">
        Select any photograph to inspect architectural elevations, interiors,
        and landscaped courtyards in full view.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {gallery.map((img, i) => (
          <button
            key={`${img}-${i}`}
            type="button"
            onClick={() => openLightbox(i)}
            aria-label={`View ${project.name} gallery photo ${i + 1} in full screen`}
            className="hover-lift hover-zoom hover-sheen group relative aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-black/12 bg-brand-black-soft text-left"
          >
            <Image
              src={img}
              alt={`${project.name} gallery ${i + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
            <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent opacity-85 group-hover:opacity-100" />
            <span className="hover-zoom-badge absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-obsidian/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              <Expand className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>Expand</span>
            </span>
          </button>
        ))}
      </div>

      {/* Photo Lightbox */}
      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-labelledby={headingId}
        onClose={() => setIsOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeLightbox();
          }
        }}
        className="m-auto h-[90vh] w-[94vw] max-w-6xl overflow-hidden rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-2xl backdrop:bg-black/88 backdrop:backdrop-blur-md"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/12 px-5 py-4 sm:px-7">
            <div>
              <h1
                id={headingId}
                className="font-editorial text-xl font-medium text-white sm:text-2xl"
              >
                {project.name}
              </h1>
              <p className="tabular-nums text-[11px] uppercase tracking-[0.22em] text-slate-light">
                Plate {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(gallery.length).padStart(2, "0")}
              </p>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              autoFocus
              aria-label="Close gallery"
              className="icon-hover icon-hover-fill touch-target-44 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 bg-surface-charcoal text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="arch-grid-dark relative flex-1 bg-obsidian">
            <Image
              src={gallery[activeIndex] ?? project.heroImage}
              alt={`${project.name} enlarged view ${activeIndex + 1}`}
              fill
              sizes="95vw"
              className="object-contain p-3 sm:p-8"
            />
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="icon-hover icon-hover-fill touch-target-44 absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[2px] border border-white/20 bg-obsidian/80 text-white backdrop-blur-md"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="icon-hover icon-hover-fill touch-target-44 absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[2px] border border-white/20 bg-obsidian/80 text-white backdrop-blur-md"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
