"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowUpRight, ArrowRight, Heart } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/branding/BrandLogo";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { ReduceEffectsToggle } from "@/components/shared/ReduceEffectsToggle";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { MOTION } from "@/lib/tokens";
import { cn } from "@/lib/utils";

const PROPERTY_LINKS = [
  { href: "/properties", label: "All Properties", desc: "Explore the full curated portfolio" },
  { href: "/properties/residential", label: "Residential", desc: "Penthouses, villas & sky residences" },
  { href: "/properties/commercial", label: "Commercial", desc: "Grade-A offices & retail spaces" },
  { href: "/3d-experience", label: "3D & 360° Studio", desc: "Apartment walkthroughs & spatial explorer" },
];

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
];

const MOBILE_ALL_LINKS = [
  { href: "/", label: "Home", index: "01" },
  { href: "/about", label: "About Us", index: "02" },
  { href: "/properties", label: "Properties", index: "03", hasSub: true },
  { href: "/projects", label: "Projects", index: "04" },
  { href: "/3d-experience", label: "3D & 360° Studio", index: "05" },
  { href: "/services", label: "Advisory Services", index: "06" },
  { href: "/partners", label: "Builder Partners", index: "07" },
  { href: "/team", label: "Leadership & Team", index: "08" },
  { href: "/blog", label: "Market Journal", index: "09" },
  { href: "/contact", label: "Contact Desk", index: "10" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { effectsDisabled } = useImmersive();
  const shouldReduceMotion = effectsDisabled;
  const { favorites } = useFavorites();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobilePropsOpen, setMobilePropsOpen] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);

  const dropdownRef = useRef<HTMLLIElement | null>(null);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
  const lastScrollY = useRef(0);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setDropdownOpen(false);
      setHiddenOnScroll(false);
      if (mobileDialogRef.current?.open) {
        mobileDialogRef.current.close();
      }
      setMobileOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 28);

      if (pathname === "/") {
        const heroEl = document.querySelector<HTMLElement>(
          '[aria-label="Architectural transformation showcase"]'
        );
        if (heroEl && heroEl.getBoundingClientRect().bottom > 80) {
          setHiddenOnScroll(false);
          lastScrollY.current = currentY;
          return;
        }
      } else if (currentY <= 110) {
        setHiddenOnScroll(false);
        lastScrollY.current = currentY;
        return;
      }

      const diff = currentY - lastScrollY.current;
      if (diff > 10) {
        setHiddenOnScroll(true);
        lastScrollY.current = currentY;
      } else if (diff < -8) {
        setHiddenOnScroll(false);
        lastScrollY.current = currentY;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  // Reset transient dropdown state when React <Activity> hides the header/route
  useLayoutEffect(() => {
    return () => {
      setDropdownOpen(false);
    };
  }, []);

  const openMobileMenu = () => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
      setMobileOpen(true);
    }
  };

  const closeMobileMenu = () => {
    const dialog = mobileDialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setMobileOpen(false);
  };

  const isPropertiesActive = pathname.startsWith("/properties");

  return (
    <>
      <header
        style={{ viewTransitionName: "site-header" }}
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:px-5 sm:pt-4 lg:px-8",
          hiddenOnScroll && !mobileOpen && !dropdownOpen
            ? "-translate-y-[125%] opacity-0"
            : "translate-y-0 opacity-100"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto relative mx-auto flex h-[62px] w-full max-w-[1360px] items-center justify-between rounded-[6px] border px-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[68px] sm:px-6 lg:px-8",
            scrolled
              ? "border-white/20 bg-obsidian/90 backdrop-blur-2xl shadow-[0_24px_60px_-14px_rgba(0,0,0,0.92),0_0_0_1px_rgba(241,89,44,0.16)]"
              : "border-white/14 bg-obsidian/64 backdrop-blur-xl shadow-[0_18px_46px_-18px_rgba(0,0,0,0.75)]"
          )}
        >
          {/* Subtle top architectural hairline catchlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-orange/65 to-transparent opacity-80"
          />

          <Link
            href="/"
            className="flex shrink-0 items-center py-1"
            aria-label="Shreeji Realtors Home"
          >
            <BrandLogo variant="horizontal" tone="light" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden isolate items-center gap-1 lg:flex">
            <ul className="flex items-center gap-1">
              <li>
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center rounded-[4px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                    pathname === "/"
                      ? "font-semibold text-white"
                      : "text-white/78 hover:text-white"
                  )}
                >
                  {pathname === "/" && !shouldReduceMotion && (
                    <motion.span
                      layoutId="floating-header-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 z-0 rounded-[4px] border border-white/14 bg-white/[0.09]"
                    />
                  )}
                  <span
                    className="link-underline relative z-10 py-0.5"
                    data-active={pathname === "/" ? "true" : undefined}
                  >
                    Home
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  aria-current={pathname === "/about" ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center rounded-[4px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                    pathname === "/about"
                      ? "font-semibold text-white"
                      : "text-white/78 hover:text-white"
                  )}
                >
                  {pathname === "/about" && !shouldReduceMotion && (
                    <motion.span
                      layoutId="floating-header-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 z-0 rounded-[4px] border border-white/14 bg-white/[0.09]"
                    />
                  )}
                  <span
                    className="link-underline relative z-10 py-0.5"
                    data-active={pathname === "/about" ? "true" : undefined}
                  >
                    About
                  </span>
                </Link>
              </li>

              <li
                ref={dropdownRef}
                className="relative"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-controls="desktop-properties-submenu"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                    isPropertiesActive
                      ? "font-semibold text-white"
                      : "text-white/78 hover:text-white"
                  )}
                >
                  {isPropertiesActive && !shouldReduceMotion && (
                    <motion.span
                      layoutId="floating-header-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 z-0 rounded-[4px] border border-white/14 bg-white/[0.09]"
                    />
                  )}
                  <span
                    className="link-underline relative z-10 py-0.5"
                    data-active={isPropertiesActive ? "true" : undefined}
                  >
                    Properties
                  </span>
                  <ChevronDown
                    className={cn(
                      "relative z-10 h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      dropdownOpen && "rotate-180 text-brand-orange"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      id="desktop-properties-submenu"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      transition={{ duration: 0.2, ease: MOTION.ease }}
                      className="absolute left-0 top-full pt-4"
                    >
                      <ul className="w-80 divide-y divide-white/8 rounded-[6px] border border-white/16 bg-obsidian/96 p-1.5 text-white shadow-[0_30px_70px_-18px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
                        {PROPERTY_LINKS.map((item) => {
                          const isItemActive = pathname === item.href;
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                aria-current={isItemActive ? "page" : undefined}
                                onClick={() => setDropdownOpen(false)}
                                className={cn(
                                  "dropdown-item-hover flex items-center justify-between gap-3 rounded-[4px] px-4 py-3.5",
                                  isItemActive && "bg-white/6 text-brand-orange"
                                )}
                              >
                                <div className="dropdown-item-text">
                                  <div
                                    className={cn(
                                      "text-xs font-semibold uppercase tracking-[0.16em]",
                                      isItemActive ? "text-brand-orange" : "text-white"
                                    )}
                                  >
                                    {item.label}
                                  </div>
                                  <div className="mt-1 text-xs text-slate-light">
                                    {item.desc}
                                  </div>
                                </div>
                                <ArrowRight
                                  className="dropdown-item-arrow h-3.5 w-3.5 shrink-0 text-brand-orange"
                                  aria-hidden="true"
                                />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>

              {NAV_LINKS.slice(2).map((link) => {
                const active =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center rounded-[4px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
                        active
                          ? "font-semibold text-white"
                          : "text-white/78 hover:text-white"
                      )}
                    >
                      {active && !shouldReduceMotion && (
                        <motion.span
                          layoutId="floating-header-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 z-0 rounded-[4px] border border-white/14 bg-white/[0.09]"
                        />
                      )}
                      <span
                        className="link-underline relative z-10 py-0.5"
                        data-active={active ? "true" : undefined}
                      >
                        {link.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ReduceEffectsToggle variant="compact" tone="dark" />
            <Link
              href="/properties?favorites=true"
              className="chip-interactive inline-flex h-10 items-center gap-2 rounded-[4px] border border-white/18 bg-white/5 px-3.5 text-xs font-medium text-white hover:border-brand-orange/70 hover:text-brand-orange"
              aria-label={`Saved properties (${favorites.length})`}
            >
              <Heart
                className={cn(
                  "h-3.5 w-3.5 text-brand-orange transition-transform duration-200",
                  favorites.length > 0 && "fill-brand-orange/30"
                )}
                aria-hidden="true"
              />
              <span className="tabular-nums">{favorites.length}</span>
            </Link>
            <PremiumButton
              href="/contact?interest=Asset+Disposition+%2F+Selling"
              variant="primary-dark"
              size="sm"
              sheen
            >
              <span>Sell With Us</span>
              <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
            </PremiumButton>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={openMobileMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-dialog"
            aria-label="Open navigation menu"
            className="icon-hover icon-hover-tint-dark inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/22 bg-white/5 text-white backdrop-blur-md lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Full-Screen Editorial Mobile Navigation Dialog */}
      <dialog
        ref={mobileDialogRef}
        id="mobile-navigation-dialog"
        aria-label="Site navigation"
        onClose={() => setMobileOpen(false)}
        className="inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-obsidian p-0 text-white backdrop:bg-black/90 lg:hidden"
      >
        <div className="arch-grid-dark relative flex min-h-full flex-col justify-between px-5 py-6 sm:px-8">
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-white/12 pb-5">
            <Link
              href="/"
              onClick={closeMobileMenu}
              aria-label="Shreeji Realtors Home"
            >
              <BrandLogo variant="horizontal" tone="light" />
            </Link>
            <button
              type="button"
              onClick={closeMobileMenu}
              autoFocus
              aria-label="Close navigation menu"
              className="icon-hover icon-hover-tint-dark touch-target-44 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/20 bg-surface-charcoal text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Numbered Editorial Links */}
          <nav aria-label="Mobile Primary" className="my-8 flex-1">
            <ul className="divide-y divide-white/10">
              {MOBILE_ALL_LINKS.map((item) => {
                if (item.hasSub) {
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        aria-expanded={mobilePropsOpen}
                        aria-controls="mobile-properties-list"
                        onClick={() => setMobilePropsOpen((v) => !v)}
                        className={cn(
                          "mobile-tap-item flex min-h-14 w-full items-center justify-between py-3 text-left",
                          isPropertiesActive && "text-brand-orange"
                        )}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                            {item.index}
                          </span>
                          <span className="font-editorial text-3xl font-medium tracking-tight">
                            {item.label}
                          </span>
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-white/70 transition-transform duration-200",
                            mobilePropsOpen && "rotate-180 text-brand-orange"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      {mobilePropsOpen && (
                        <ul
                          id="mobile-properties-list"
                          className="mb-3 ml-9 space-y-1 border-l border-brand-orange/50 pl-4"
                        >
                          {PROPERTY_LINKS.map((sub) => (
                            <li key={sub.href}>
                              <Link
                                href={sub.href}
                                onClick={closeMobileMenu}
                                aria-current={pathname === sub.href ? "page" : undefined}
                                className={cn(
                                  "mobile-tap-item flex min-h-11 items-center justify-between rounded-[2px] px-2 py-2 text-sm uppercase tracking-[0.16em]",
                                  pathname === sub.href
                                    ? "font-semibold text-brand-orange"
                                    : "text-slate-light"
                                )}
                              >
                                <span>{sub.label}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                }

                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "mobile-tap-item flex min-h-14 items-center justify-between py-3",
                        active ? "text-brand-orange" : "text-white"
                      )}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-orange">
                          {item.index}
                        </span>
                        <span className="font-editorial text-3xl font-medium tracking-tight">
                          {item.label}
                        </span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-white/40" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer Desk Actions */}
          <div className="space-y-4 border-t border-white/12 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-light">
              <span>South Bopal, Ahmedabad</span>
              <div className="flex items-center gap-3">
                <ReduceEffectsToggle variant="labeled" tone="dark" />
                <Link
                  href="/properties?favorites=true"
                  onClick={closeMobileMenu}
                  className="inline-flex min-h-10 items-center gap-1.5 text-brand-orange"
                >
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">Saved ({favorites.length})</span>
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <PremiumButton
                href="/contact?interest=Asset+Disposition+%2F+Selling"
                variant="primary-dark"
                size="md"
                onClick={closeMobileMenu}
                className="w-full"
              >
                <span>Request Valuation</span>
                <ArrowUpRight className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
              </PremiumButton>
              <PremiumButton
                href="/contact"
                variant="outline-dark"
                size="md"
                onClick={closeMobileMenu}
                className="w-full"
              >
                <span>Book Consultation</span>
              </PremiumButton>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
