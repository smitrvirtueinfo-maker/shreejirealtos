"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Grid2X2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PropertyGalleryProps {
  title: string;
  images: string[];
  heroImage: string;
}

export function PropertyGallery({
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
      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-canvas-alt shadow-[0_24px_60px_-28px_rgba(0,0,0,0.22)]">
        {gallery.length === 1 ? (
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="group relative block aspect-[16/9] w-full overflow-hidden text-left lg:h-[520px] lg:aspect-auto"
            aria-label={`Open full screen view of ${title}`}
          >
            <Image
              src={gallery[0]}
              alt={`${title} primary view`}
              fill
              priority
              fetchPriority="high"
              unoptimized={gallery[0].startsWith("http")}
              sizes="(max-width: 1024px) 100vw, 1360px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </button>
        ) : (
          <div className="grid gap-2 lg:h-[520px] lg:grid-cols-12">
            {/* Primary Hero Frame */}
            <button
              type="button"
              onClick={() => openLightbox(0)}
              aria-label={`View ${title} primary photo in full screen`}
              className={cn(
                "group relative aspect-[16/10] w-full overflow-hidden bg-brand-black-soft text-left lg:aspect-auto lg:h-full",
                sideImages.length === 1 ? "lg:col-span-7" : "lg:col-span-7"
              )}
            >
              <Image
                src={gallery[0]}
                alt={`${title} primary view`}
                fill
                priority
                fetchPriority="high"
                unoptimized={gallery[0].startsWith("http")}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-md">
                <Expand className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                <span>Expand View</span>
              </span>
            </button>

            {/* Secondary Bento Tiles */}
            <div
              className={cn(
                "grid gap-2 lg:col-span-5 lg:h-full",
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
                      "group relative aspect-[16/10] w-full overflow-hidden bg-brand-black-soft text-left lg:aspect-auto lg:h-full",
                      spanFullOnThree
                    )}
                  >
                    <Image
                      src={img}
                      alt={`${title} gallery image ${actualIndex + 1}`}
                      fill
                      unoptimized={img.startsWith("http")}
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
                    {isLastTile && extraCount > 0 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[2px] transition-colors group-hover:bg-black/45">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/65 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white">
                          +{extraCount} More
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating All-Photos Pill */}
        {gallery.length > 1 && (
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-brand-black shadow-lg backdrop-blur-md transition-all hover:border-brand-orange hover:bg-brand-black hover:text-white"
          >
            <Grid2X2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>View All {gallery.length} Photos</span>
          </button>
        )}
      </div>

      {/* Native Modal Lightbox */}
      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onClose={() => setIsOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeLightbox();
          }
        }}
        className="m-auto h-[92vh] w-[94vw] max-w-6xl overflow-hidden rounded-3xl border border-white/15 bg-brand-black p-0 text-white shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-md"
      >
        <div className="flex h-full flex-col">
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
            <div>
              <h2
                id={headingId}
                className="font-editorial text-xl font-medium text-white sm:text-2xl"
              >
                {title}
              </h2>
              <p className="text-xs uppercase tracking-[0.18em] text-white/60">
                Photo {activeIndex + 1} of {gallery.length}
              </p>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              autoFocus
              aria-label="Close gallery"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:border-brand-orange hover:bg-brand-orange-btn"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Main Stage */}
          <div className="relative flex-1 bg-black/60">
            <Image
              src={gallery[activeIndex] ?? heroImage}
              alt={`${title} enlarged view ${activeIndex + 1}`}
              fill
              unoptimized={(gallery[activeIndex] ?? heroImage).startsWith("http")}
              sizes="95vw"
              className="object-contain p-3 sm:p-6"
            />
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-brand-orange hover:bg-brand-orange-btn"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-brand-orange hover:bg-brand-orange-btn"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto border-t border-white/10 bg-brand-black-soft px-5 py-3.5">
              {gallery.map((img, idx) => (
                <button
                  key={`lb-${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Jump to photo ${idx + 1}`}
                  className={cn(
                    "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                    activeIndex === idx
                      ? "border-brand-orange opacity-100"
                      : "border-transparent opacity-50 hover:opacity-90"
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
