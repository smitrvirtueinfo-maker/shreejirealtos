"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowUpRight, Heart } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrandLogo } from "@/components/branding/BrandLogo";
import { useFavorites } from "@/components/shared/FavoritesContext";
import { cn } from "@/lib/utils";

const PROPERTY_LINKS = [
  { href: "/properties", label: "All Properties", desc: "Explore the full curated portfolio" },
  { href: "/properties/residential", label: "Residential", desc: "Penthouses, villas & sky residences" },
  { href: "/properties/commercial", label: "Commercial", desc: "Grade-A offices & retail spaces" },
  { href: "/3d-experience", label: "3D Experience", desc: "Interactive 360° spatial walkthroughs" },
];

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { favorites } = useFavorites();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobilePropsOpen, setMobilePropsOpen] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setDropdownOpen(false);
    setHiddenOnScroll(false);
  }

  const dropdownRef = useRef<HTMLLIElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);

      if (pathname === "/") {
        const heroEl = document.querySelector<HTMLElement>(
          '[aria-label="Architectural transformation showcase"]'
        );
        if (heroEl && heroEl.getBoundingClientRect().bottom > 80) {
          setHiddenOnScroll(false);
          lastScrollY.current = currentY;
          return;
        }
      } else if (currentY <= 100) {
        setHiddenOnScroll(false);
        lastScrollY.current = currentY;
        return;
      }

      const diff = currentY - lastScrollY.current;
      if (diff > 8) {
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
        if (mobileOpen) {
          setMobileOpen(false);
          mobileTriggerRef.current?.focus();
        }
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
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      mobileCloseRef.current?.focus();
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isPropertiesActive =
    pathname.startsWith("/properties") || pathname === "/3d-experience";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-3 z-50 px-3 transition-all duration-300 ease-out will-change-transform sm:top-4 sm:px-6 lg:px-8",
        hiddenOnScroll && !mobileOpen && !dropdownOpen
          ? "-translate-y-[calc(100%+1.5rem)] opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-[66px] w-full max-w-[1360px] items-center justify-between rounded-full border px-4 backdrop-blur-md transition-shadow duration-300 sm:h-[70px] sm:px-7",
          scrolled
            ? "border-black/12 bg-white/97 shadow-[0_16px_42px_-14px_rgba(0,0,0,0.24)]"
            : "border-black/10 bg-white/95 shadow-[0_12px_32px_-14px_rgba(0,0,0,0.18)]"
        )}
      >
        <Link
          href="/"
          className="flex shrink-0 items-center py-1"
          aria-label="Shreeji Realtors Home"
        >
          <BrandLogo variant="horizontal" tone="dark" />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            <li>
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={cn(
                  "inline-flex items-center border-b-2 px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                  pathname === "/"
                    ? "border-brand-orange font-semibold text-brand-black"
                    : "border-transparent text-slate hover:text-brand-black"
                )}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                aria-current={pathname === "/about" ? "page" : undefined}
                className={cn(
                  "inline-flex items-center border-b-2 px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                  pathname === "/about"
                    ? "border-brand-orange font-semibold text-brand-black"
                    : "border-transparent text-slate hover:text-brand-black"
                )}
              >
                About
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
                  "inline-flex items-center gap-1 border-b-2 px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                  isPropertiesActive
                    ? "border-brand-orange font-semibold text-brand-black"
                    : "border-transparent text-slate hover:text-brand-black"
                )}
              >
                <span>Properties</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    dropdownOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    id="desktop-properties-submenu"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full pt-2.5"
                  >
                    <ul className="w-72 rounded-xl border border-black/12 bg-white p-2 text-brand-black shadow-[0_20px_50px_-14px_rgba(0,0,0,0.22)]">
                      {PROPERTY_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={pathname === item.href ? "page" : undefined}
                            className={cn(
                              "block rounded-lg px-4 py-3 transition-colors hover:bg-canvas",
                              pathname === item.href && "bg-canvas font-semibold text-brand-orange-ink"
                            )}
                          >
                            <div className="text-sm font-medium text-brand-black">{item.label}</div>
                            <div className="mt-0.5 text-xs text-slate">{item.desc}</div>
                          </Link>
                        </li>
                      ))}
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
                      "inline-flex items-center border-b-2 px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                      active
                        ? "border-brand-orange font-semibold text-brand-black"
                        : "border-transparent text-slate hover:text-brand-black"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/properties?favorites=true"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 bg-canvas px-3 text-xs font-medium text-brand-black transition-colors hover:border-brand-orange"
            aria-label={`Saved properties (${favorites.length})`}
          >
            <Heart className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>{favorites.length}</span>
          </Link>
          <Link
            href="/contact?interest=Asset+Disposition+%2F+Selling"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-orange-btn px-5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-brand-black"
          >
            <span>Sell With Us</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label="Open navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/20 bg-canvas text-brand-black lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-50 lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.nav
              aria-label="Mobile Primary"
              initial={shouldReduceMotion ? { x: 0 } : { x: "100%" }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto border-l border-black/10 bg-white p-6 text-brand-black shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-5">
                <BrandLogo variant="horizontal" tone="dark" />
                <button
                  ref={mobileCloseRef}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    mobileTriggerRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-brand-black hover:border-brand-orange"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <ul className="mt-6 flex flex-1 flex-col gap-1">
                <li>
                  <Link href="/" className="flex min-h-11 items-center px-2 py-2.5 text-lg font-medium hover:text-brand-orange-ink">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="flex min-h-11 items-center px-2 py-2.5 text-lg font-medium hover:text-brand-orange-ink">
                    About Us
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    aria-expanded={mobilePropsOpen}
                    aria-controls="mobile-properties-list"
                    onClick={() => setMobilePropsOpen((v) => !v)}
                    className="flex min-h-11 w-full items-center justify-between px-2 py-2.5 text-left text-lg font-medium hover:text-brand-orange-ink"
                  >
                    <span>Properties</span>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", mobilePropsOpen && "rotate-180")} />
                  </button>
                  {mobilePropsOpen && (
                    <ul id="mobile-properties-list" className="ml-4 border-l-2 border-brand-orange pl-4 py-1 space-y-1">
                      {PROPERTY_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} className="flex min-h-10 items-center py-1.5 text-sm text-slate hover:text-brand-black">
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
                {NAV_LINKS.slice(2).map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="flex min-h-11 items-center px-2 py-2.5 text-lg font-medium hover:text-brand-orange-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-black/10 pt-5 space-y-3">
                <Link
                  href="/contact?interest=Asset+Disposition+%2F+Selling"
                  className="flex min-h-11 items-center justify-center rounded-full bg-brand-orange-btn px-4 py-3 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-brand-black"
                >
                  Request Seller Valuation
                </Link>
                <Link
                  href="/contact"
                  className="flex min-h-11 items-center justify-center rounded-full border border-black/20 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-brand-black transition-colors hover:border-brand-orange"
                >
                  Book Private Consultation
                </Link>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
