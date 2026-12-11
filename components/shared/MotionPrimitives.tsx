"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useImmersive } from "@/components/shared/ImmersiveContext";
import { MOTION } from "@/lib/tokens";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function subscribeFinePointer(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function getFinePointerServerSnapshot(): boolean {
  return false;
}

/**
 * Returns true on the client when the device supports fine-pointer hover
 * and neither prefers-reduced-motion nor "Reduce effects" is enabled.
 */
export function useFinePointerMotion(): boolean {
  const { effectsDisabled } = useImmersive();
  const fineHover = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );

  return !effectsDisabled && fineHover;
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 22,
}: RevealProps) {
  const { effectsDisabled } = useImmersive();

  if (effectsDisabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: MOTION.durations.slow, delay, ease: MOTION.ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function buildSplitNodes(
  node: React.ReactNode,
  mode: "words" | "chars",
  counter: { idx: number },
  baseDelay: number,
  immediate: boolean,
  ready: boolean
): React.ReactNode {
  if (typeof node === "string" || typeof node === "number") {
    const text = String(node);
    const tokens = text.split(/(\s+)/);

    return tokens.map((token, tIdx) => {
      if (!token) return null;
      if (/^\s+$/.test(token)) {
        return <React.Fragment key={`sp-${counter.idx}-${tIdx}`}>{token}</React.Fragment>;
      }

      if (mode === "chars") {
        return (
          <span
            key={`word-${counter.idx}-${tIdx}`}
            className="inline-block whitespace-nowrap"
          >
            {Array.from(token).map((char, cIdx) => {
              const order = counter.idx++;
              const itemDelay = baseDelay + order * MOTION.splitText.staggerChar;
              return (
                <span
                  key={`ch-${order}-${cIdx}`}
                  className="inline-block overflow-hidden align-bottom pb-[0.16em] -mb-[0.16em] px-[0.03em] -mx-[0.03em]"
                >
                  <motion.span
                    className="inline-block"
                    initial={{ y: "112%", opacity: 0 }}
                    animate={
                      immediate
                        ? ready
                          ? { y: "0%", opacity: 1 }
                          : { y: "112%", opacity: 0 }
                        : undefined
                    }
                    whileInView={immediate ? undefined : { y: "0%", opacity: 1 }}
                    viewport={immediate ? undefined : { once: true, amount: 0.15 }}
                    transition={{
                      duration: MOTION.splitText.duration,
                      delay: itemDelay,
                      ease: MOTION.ease,
                    }}
                  >
                    {char}
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      }

      const order = counter.idx++;
      const itemDelay = baseDelay + order * MOTION.splitText.staggerWord;
      return (
        <span
          key={`wd-${order}-${tIdx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.16em] -mb-[0.16em] px-[0.04em] -mx-[0.04em]"
        >
          <motion.span
            className="inline-block"
            initial={immediate ? { y: "105%", opacity: 0.01 } : { y: "108%", opacity: 0 }}
            animate={
              immediate
                ? ready
                  ? { y: "0%", opacity: 1 }
                  : { y: "105%", opacity: 0.01 }
                : undefined
            }
            whileInView={immediate ? undefined : { y: "0%", opacity: 1 }}
            viewport={immediate ? undefined : { once: true, amount: 0.15 }}
            transition={{
              duration: immediate ? 0.65 : MOTION.splitText.duration,
              delay: itemDelay,
              ease: MOTION.ease,
            }}
          >
            {token}
          </motion.span>
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>
        {buildSplitNodes(child, mode, counter, baseDelay, immediate, ready)}
      </React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    if (node.type === React.Fragment || typeof node.type === "string") {
      return React.cloneElement(
        node,
        undefined,
        buildSplitNodes(
          node.props.children,
          mode,
          counter,
          baseDelay,
          immediate,
          ready
        )
      );
    }
  }

  return node;
}

/**
 * Architectural masked split-text reveal for display headlines and editorial copy.
 * Supports "words", "chars", or "block" modes, syncing immediate hero reveals
 * with preloader completion and falling back to static DOM when effects are reduced.
 */
export function SplitTextReveal({
  children,
  className,
  delay = 0,
  immediate = false,
  mode = "words",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  mode?: "block" | "words" | "chars";
}) {
  const { effectsDisabled, preloaderDone } = useImmersive();

  const isBlockChild =
    React.isValidElement(children) &&
    typeof children.type === "string" &&
    ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div"].includes(children.type);

  if (effectsDisabled) {
    if (isBlockChild) return <>{children}</>;
    return <span className={cn("inline", className)}>{children}</span>;
  }

  if (mode === "block") {
    return (
      <div className={cn("overflow-hidden pb-[0.16em] -mb-[0.16em]", className)}>
        <motion.div
          initial={immediate ? { y: "24%", opacity: 0.01 } : { y: "105%", opacity: 0 }}
          animate={
            immediate
              ? preloaderDone
                ? { y: "0%", opacity: 1 }
                : { y: "24%", opacity: 0.01 }
              : undefined
          }
          whileInView={immediate ? undefined : { y: "0%", opacity: 1 }}
          viewport={immediate ? undefined : { once: true, amount: 0.15 }}
          transition={{ duration: immediate ? 0.55 : 0.78, delay, ease: MOTION.ease }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  const counter = { idx: 0 };

  if (mode === "chars") {
    const plainText = extractPlainText(children);
    if (isBlockChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
      return React.cloneElement(
        children,
        undefined,
        <>
          <span className="visually-hidden">{plainText}</span>
          <span aria-hidden="true" className="inline">
            {buildSplitNodes(children.props.children, "chars", counter, delay, immediate, preloaderDone)}
          </span>
        </>
      );
    }
    return (
      <span className={cn("inline", className)}>
        <span className="visually-hidden">{plainText}</span>
        <span aria-hidden="true" className="inline">
          {buildSplitNodes(children, "chars", counter, delay, immediate, preloaderDone)}
        </span>
      </span>
    );
  }

  const splitResult = buildSplitNodes(
    children,
    "words",
    counter,
    delay,
    immediate,
    preloaderDone
  );

  if (isBlockChild) {
    return <>{splitResult}</>;
  }

  return <span className={cn("inline", className)}>{splitResult}</span>;
}

/**
 * Architectural curtain clip-path reveal for photography frames and panels.
 */
export function ImageClipReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { effectsDisabled } = useImmersive();

  if (effectsDisabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: "inset(6% 0% 6% 0%)", opacity: 0.85, scale: 1.03 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: MOTION.durations.curtain, delay, ease: MOTION.ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Dark <-> Light architectural clip-path wipe section wrapper.
 * Falls back to full unclipped surface when reduced motion or Reduce Effects is active.
 */
export function ClipPathWipe({
  children,
  className,
  direction = "up",
}: {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "horizontal";
}) {
  const { effectsDisabled } = useImmersive();

  if (effectsDisabled) {
    return <div className={className}>{children}</div>;
  }

  const initialClip =
    direction === "horizontal"
      ? "inset(0% 4% 0% 4%)"
      : "inset(4% 0% 0% 0%)";

  return (
    <motion.div
      initial={{ clipPath: initialClip }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: MOTION.durations.curtain, ease: MOTION.ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle vertical parallax wrapper for large showcase photography.
 */
export function ParallaxFrame({
  children,
  className,
  offset = 24,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { effectsDisabled } = useImmersive();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        style={effectsDisabled ? undefined : { y }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Smooth tabular-nums count-up triggered when entering viewport or when value updates.
 */
export function CountUpMetric({
  value,
  prefix = "",
  suffix = "",
  padZero = false,
  formatIndian = true,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  padZero?: boolean;
  formatIndian?: boolean;
  className?: string;
}) {
  const { effectsDisabled } = useImmersive();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(value);
  const hasEnteredRef = useRef(false);

  useEffect(() => {
    if (effectsDisabled) return;
    const el = ref.current;
    if (!el) return;

    const animateTo = (fromVal: number, toVal: number) => {
      const duration = 680;
      const start = performance.now();
      let rafId = 0;

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(fromVal + (toVal - fromVal) * eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplay(toVal);
        }
      };

      rafId = window.requestAnimationFrame(step);
      return () => window.cancelAnimationFrame(rafId);
    };

    if (hasEnteredRef.current && prevValueRef.current !== value) {
      const fromVal = prevValueRef.current;
      prevValueRef.current = value;
      return animateTo(fromVal, value);
    }

    if (hasEnteredRef.current) return;

    let cancelAnim: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasEnteredRef.current) return;
        hasEnteredRef.current = true;
        observer.disconnect();
        prevValueRef.current = value;
        cancelAnim = animateTo(0, value);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnim?.();
    };
  }, [value, effectsDisabled]);

  const shown = effectsDisabled ? value : display;
  const formatted = padZero
    ? String(shown).padStart(2, "0")
    : formatIndian
    ? shown.toLocaleString("en-IN")
    : String(shown);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Slim top-of-viewport architectural scroll progress rail.
 * Uses CSS animation-timeline: scroll() where supported with lightweight JS fallback.
 */
export function ScrollProgressRail() {
  const { effectsDisabled } = useImmersive();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (effectsDisabled) return;
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) {
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [effectsDisabled]);

  if (effectsDisabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="scroll-progress-native h-full w-full origin-left bg-gradient-to-r from-brand-orange via-ember to-brand-orange"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

export function StaggerContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { effectsDisabled } = useImmersive();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || effectsDisabled) return;

    const items = el.querySelectorAll("[data-stagger-item]");
    if (!items.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: MOTION.easeGsap,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [effectsDisabled]);

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}

/**
 * Subtle spring magnetic pull on desktop fine pointers for signature Hero CTAs.
 * Disabled automatically on touch devices, prefers-reduced-motion, and Reduce Effects.
 */
export function MagneticCta({
  children,
  className,
  strengthX = 9,
  strengthY = 6,
}: {
  children: React.ReactNode;
  className?: string;
  strengthX?: number;
  strengthY?: number;
}) {
  const enabled = useFinePointerMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, MOTION.springs.magnetic);
  const springY = useSpring(rawY, MOTION.springs.magnetic);

  if (!enabled) {
    return <div className={cn("inline-block", className)}>{children}</div>;
  }

  return (
    <motion.div
      style={{ x: springX, y: springY }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        rawX.set(Math.max(-1, Math.min(1, nx)) * strengthX);
        rawY.set(Math.max(-1, Math.min(1, ny)) * strengthY);
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      onBlurCapture={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle 2-degree cursor-follow tilt + cursor-tracking shadow & radial sheen
 * for featured showcase cards. Disabled on touch and reduced-motion / Reduce Effects.
 */
export function TiltCard({
  enabled = false,
  className,
  staggerItem = false,
  "data-cursor": dataCursor,
  children,
}: {
  enabled?: boolean;
  className?: string;
  staggerItem?: boolean;
  "data-cursor"?: string;
  children: React.ReactNode;
}) {
  const fineMotion = useFinePointerMotion();
  const activeTilt = enabled && fineMotion;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const glowPctX = useMotionValue(50);
  const glowPctY = useMotionValue(50);
  const hoverTarget = useMotionValue(0);

  const smoothPx = useSpring(px, MOTION.springs.tilt);
  const smoothPy = useSpring(py, MOTION.springs.tilt);
  const smoothHover = useSpring(hoverTarget, { stiffness: 220, damping: 30 });

  const [shadowActive, setShadowActive] = useState(false);

  useMotionValueEvent(smoothHover, "change", (latest) => {
    if (latest > 0.01 && !shadowActive) {
      setShadowActive(true);
    } else if (latest <= 0.01 && shadowActive) {
      setShadowActive(false);
    }
  });

  const rotateX = useTransform(smoothPy, [-0.5, 0.5], [2.2, -2.2]);
  const rotateY = useTransform(smoothPx, [-0.5, 0.5], [-2.2, 2.2]);
  const shadowX = useTransform(
    [smoothPx, smoothHover],
    ([x, h]) => Number(x) * -22 * Number(h)
  );
  const shadowY = useTransform(
    [smoothPy, smoothHover],
    ([y, h]) => 12 + (10 - Number(y) * 12) * Number(h)
  );
  const shadowBlur = useTransform(smoothHover, [0, 1], [32, 48]);
  const shadowSpread = useTransform(smoothHover, [0, 1], [-18, -14]);
  const shadowAlpha = useTransform(smoothHover, [0, 1], [0.14, 0.24]);
  const dynamicBoxShadow = useMotionTemplate`${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px rgba(10, 10, 10, ${shadowAlpha})`;
  const dynamicGlow = useMotionTemplate`radial-gradient(380px circle at ${glowPctX}% ${glowPctY}%, rgba(241, 89, 44, 0.08), transparent 65%)`;

  if (!activeTilt) {
    return (
      <article
        data-stagger-item={staggerItem ? "" : undefined}
        data-cursor={dataCursor}
        className={className}
      >
        {children}
      </article>
    );
  }

  return (
    <motion.article
      data-stagger-item={staggerItem ? "" : undefined}
      data-cursor={dataCursor}
      style={{
        transformPerspective: 1100,
        rotateX,
        rotateY,
        boxShadow: shadowActive ? dynamicBoxShadow : undefined,
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        hoverTarget.set(1);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        px.set(Math.max(-0.5, Math.min(0.5, relX - 0.5)));
        py.set(Math.max(-0.5, Math.min(0.5, relY - 0.5)));
        glowPctX.set(Math.max(0, Math.min(100, relX * 100)));
        glowPctY.set(Math.max(0, Math.min(100, relY * 100)));
        hoverTarget.set(1);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
        hoverTarget.set(0);
      }}
      className={cn("relative", className)}
    >
      <motion.div
        aria-hidden="true"
        style={{
          background: dynamicGlow,
          opacity: smoothHover,
        }}
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
      />
      {children}
    </motion.article>
  );
}
