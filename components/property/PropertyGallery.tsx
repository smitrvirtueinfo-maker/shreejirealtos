"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Grid2X2, X } from "lucide-react";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { DistortionImage } from "@/components/shared/DistortionImage";
import { SharedElementTransition } from "@/components/shared/RouteTransition";
import { cn } from "@/lib/utils";

interface PropertyGalleryProps {
  slug: string;
  title: string;
  images: string[];
  heroImage: string;
}

export function PropertyGallery({
  slug,
  title,
  images,
  heroImage,
}: PropertyGalleryProps) {
  const gallery = images.length > 0 ? images : [heroImage];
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

  const sideImages = gallery.slice(1, 5);
  const extraCount = Math.max(0, gallery.length - 5);

  return (
    <>
      <div className="relative overflow-hidden rounded-[4px] border border-black/14 bg-obsidian p-1.5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.3)]">
        {gallery.length === 1 ? (
          <button
            type="button"
            onClick={() => openLightbox(0)}
            data-cursor="open"
            className="hover-zoom hover-sheen group relative block aspect-[16/9] w-full overflow-hidden rounded-[2px] text-left lg:h-[520px] lg:aspect-auto"
            aria-label={`Open full screen view of ${title}`}
          >
            <SharedElementTransition name={`property-hero-${slug}`}>
              <div className="relative h-full w-full">
                <DistortionImage
                  src={gallery[0]}
                  alt={`${title} primary view`}
                  fill
                  priority
                  fetchPriority="high"
                  unoptimized={gallery[0].startsWith("http")}
                  sizes="(max-width: 1024px) 100vw, 1360px"
                  className="h-full w-full"
                />
              </div>
            </SharedElementTransition>
            <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-80 group-hover:opacity-100" />
            <span className="hover-zoom-badge absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-[2px] border border-white/25 bg-obsidian/80 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
              <Expand className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>Expand View</span>
            </span>
          </button>
        ) : (
          <div className="grid gap-1.5 lg:h-[520px] lg:grid-cols-12">
            {/* Primary Hero Frame */}
            <button
              type="button"
              onClick={() => openLightbox(0)}
              data-cursor="open"
              aria-label={`View ${title} primary photo in full screen`}
              className="hover-zoom hover-sheen group relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-brand-black-soft text-left lg:col-span-7 lg:aspect-auto lg:h-full"
            >
              <SharedElementTransition name={`property-hero-${slug}`}>
                <div className="relative h-full w-full">
                  <DistortionImage
                    src={gallery[0]}
                    alt={`${title} primary view`}
                    fill
                    priority
                    fetchPriority="high"
                    unoptimized={gallery[0].startsWith("http")}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="h-full w-full"
                  />
                </div>
              </SharedElementTransition>
              <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/60 via-transparent to-transparent opacity-85 group-hover:opacity-100" />
              <span className="hover-zoom-badge absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-[2px] border border-white/25 bg-obsidian/80 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                <Expand className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                <span>Expand View</span>
              </span>
            </button>

            {/* Secondary Bento Tiles */}
            <div
              className={cn(
                "grid gap-1.5 lg:col-span-5 lg:h-full",
                sideImages.length === 1
                  ? "grid-cols-1"
                  : sideImages.length === 2
                  ? "grid-cols-2 lg:grid-cols-1 lg:grid-rows-2"
                  : sideImages.length === 3
                  ? "grid-cols-3 lg:grid-cols-2 lg:grid-rows-2"
                  : "grid-cols-2 grid-rows-2"
              )}
            >
              {sideImages.map((img, idx) => {
                const actualIndex = idx + 1;
                const isLastTile = idx === sideImages.length - 1;
                const spanFullOnThree =
                  sideImages.length === 3 && idx === 0 ? "lg:col-span-2" : "";

                return (
                  <button
                    key={`${img}-${actualIndex}`}
                    type="button"
                    onClick={() => openLightbox(actualIndex)}
                    aria-label={`View ${title} photo ${actualIndex + 1} in full screen`}
                    className={cn(
                      "hover-zoom group relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-brand-black-soft text-left lg:aspect-auto lg:h-full",
                      spanFullOnThree
                    )}
                  >
                    <Image
                      src={img}
                      alt={`${title} gallery image ${actualIndex + 1}`}
                      fill
                      unoptimized={img.startsWith("http")}
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                    <div className="hover-zoom-overlay pointer-events-none absolute inset-0 bg-obsidian/20 group-hover:bg-obsidian/0" />
                    {isLastTile && extraCount > 0 ? (
                      <div className="hover-zoom-overlay absolute inset-0 flex items-center justify-center bg-obsidian/60 backdrop-blur-[2px] group-hover:bg-obsidian/45">
                        <span className="inline-flex items-center gap-2 rounded-[2px] border border-white/30 bg-obsidian/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                          +{extraCount} More
                        </span>
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="hover-zoom-badge absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/25 bg-obsidian/75 text-white backdrop-blur-md"
                      >
                        <Expand className="h-3.5 w-3.5 text-brand-orange" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating All-Photos Action */}
        {gallery.length > 1 && (
          <PremiumButton
            onClick={() => openLightbox(0)}
            variant="outline-dark"
            size="sm"
            className="absolute bottom-4 right-4 z-10 bg-obsidian/85 backdrop-blur-md"
          >
            <Grid2X2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>View All {gallery.length} Photos</span>
          </PremiumButton>
        )}
      </div>

      {/* Native Modal Lightbox */}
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
        className="m-auto h-[92vh] w-[94vw] max-w-6xl overflow-hidden rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-2xl backdrop:bg-black/88 backdrop:backdrop-blur-md"
      >
        <div className="flex h-full flex-col">
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between border-b border-white/12 px-5 py-4 sm:px-7">
            <div>
              <h1
                id={headingId}
                className="font-editorial text-xl font-medium text-white sm:text-2xl"
              >
                {title}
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

          {/* Main Stage */}
          <div className="arch-grid-dark relative flex-1 bg-obsidian">
            <Image
              src={gallery[activeIndex] ?? heroImage}
              alt={`${title} enlarged view ${activeIndex + 1}`}
              fill
              unoptimized={(gallery[activeIndex] ?? heroImage).startsWith("http")}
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

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto border-t border-white/12 bg-brand-black-soft px-5 py-3.5">
              {gallery.map((img, idx) => (
                <button
                  key={`lb-${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Jump to photo ${idx + 1}`}
                  className={cn(
                    "chip-interactive relative h-14 w-20 shrink-0 overflow-hidden rounded-[2px] border-2",
                    activeIndex === idx
                      ? "border-brand-orange opacity-100"
                      : "border-transparent opacity-55 hover:opacity-95 focus-visible:opacity-100"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    unoptimized={img.startsWith("http")}
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
