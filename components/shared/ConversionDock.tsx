"use client";

import React, { useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CalendarClock, MessageSquare, PhoneCall, X } from "lucide-react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { cn } from "@/lib/utils";

type DockTab = "inquiry" | "visit";

export function ConversionDock() {
  const pathname = usePathname();
  const { preloaderDone } = useImmersive();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DockTab>("inquiry");

  const contextLabel = useMemo(() => {
    if (pathname.startsWith("/properties/")) {
      return `Property: ${pathname.replace("/properties/", "")}`;
    }
    if (pathname.startsWith("/projects/")) {
      return `Project: ${pathname.replace("/projects/", "")}`;
    }
    if (pathname.startsWith("/3d-experience")) {
      return "3D Walkthrough Studio Inquiry";
    }
    return "Ahmedabad Private Advisory";
  }, [pathname]);

  const openModal = (tab: DockTab) => {
    setActiveTab(tab);
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
      setOpen(true);
    }
  };

  const closeModal = () => {
    const dlg = dialogRef.current;
    if (dlg?.open) dlg.close();
    setOpen(false);
  };

  return (
    <>
      <div
        aria-label="Quick concierge actions"
        className={cn(
          "fixed bottom-5 left-4 z-40 flex items-center gap-1 rounded-full border border-white/15 bg-obsidian/92 p-1 text-white shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md transition-opacity duration-500 sm:bottom-6 sm:left-6 sm:gap-1.5 sm:p-1.5",
          preloaderDone ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <button
          type="button"
          onClick={() => openModal("inquiry")}
          data-cursor="open"
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:h-11 sm:px-3.5"
        >
          <MessageSquare className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
          <span>Enquire</span>
        </button>

        <span aria-hidden="true" className="h-4 w-px bg-white/15" />

        <a
          href="https://wa.me/918980800903?text=Hello%20Shreeji%20Realtors%2C%20I%20would%20like%20assistance%20regarding%20curated%20properties%20in%20Ahmedabad."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message Shreeji Realtors on WhatsApp (+91 89808 00903)"
          data-cursor="open"
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-emerald-500/20 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:h-11 sm:px-3.5"
        >
          <PhoneCall className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => openModal("visit")}
          data-cursor="open"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-orange-btn px-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_8px_20px_-6px_rgba(241,89,44,0.65)] transition-colors hover:bg-brand-orange-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-11 sm:px-4"
        >
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            <span className="sm:hidden">Visit</span>
            <span className="hidden sm:inline">Book Visit</span>
          </span>
        </button>
      </div>

      {/* Persistent Concierge Conversion Dialog */}
      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-label="Shreeji Realtors Concierge Desk"
        onCancel={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
        className="m-auto max-h-[90vh] w-[94vw] max-w-2xl overflow-y-auto rounded-[4px] border border-white/15 bg-obsidian p-0 text-white shadow-[0_28px_80px_-12px_rgba(0,0,0,0.88)] backdrop:bg-obsidian/80 backdrop:backdrop-blur-md"
      >
        <div className="border-b border-white/10 bg-brand-black-soft px-5 py-4 sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Concierge Request Type"
              className="inline-flex gap-1.5 rounded-[2px] border border-white/15 bg-obsidian p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "inquiry"}
                onClick={() => setActiveTab("inquiry")}
                className={cn(
                  "rounded-[2px] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
                  activeTab === "inquiry"
                    ? "bg-brand-orange-btn text-white"
                    : "text-slate-light hover:text-white"
                )}
              >
                Enquire
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "visit"}
                onClick={() => setActiveTab("visit")}
                className={cn(
                  "rounded-[2px] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
                  activeTab === "visit"
                    ? "bg-brand-orange-btn text-white"
                    : "text-slate-light hover:text-white"
                )}
              >
                Book Site Visit
              </button>
            </div>

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close concierge dialog"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/15 bg-obsidian text-white/80 transition-colors hover:border-brand-orange hover:text-brand-orange"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {open && (
          <div>
            {activeTab === "inquiry" ? (
              <InquiryForm
                tone="dark"
                showVisitDate={false}
                defaultInterest={
                  pathname.includes("/sell")
                    ? "Asset Disposition / Selling"
                    : "Residential Acquisition"
                }
                defaultMessage={`Regarding ${contextLabel}`}
                title="Direct Advisory Desk"
              />
            ) : (
              <SiteVisitForm
                tone="dark"
                contextLabel={contextLabel}
                title="Schedule Private Viewing"
              />
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
