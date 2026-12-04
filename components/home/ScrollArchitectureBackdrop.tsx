"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";

export function ScrollArchitectureBackdrop() {
  const shouldReduceMotion = useReducedMotion();
  const [scrollPx, setScrollPx] = useState(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrollPx(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Strong, unmistakable parallax motion
  const skylineBackY = useTransform(smoothProgress, [0, 1], ["14%", "-24%"]);
  const skylineBackX = useTransform(smoothProgress, [0, 1], ["2%", "-6%"]);
  const skylineFrontX = useTransform(smoothProgress, [0, 1], ["-8%", "10%"]);
  const skylineFrontY = useTransform(smoothProgress, [0, 1], ["18%", "-18%"]);
  const compassRotate = useTransform(smoothProgress, [0, 1], [0, 220]);
  const compassScale = useTransform(smoothProgress, [0, 0.5, 1], [0.92, 1.12, 0.96]);
  const blueprintY = useTransform(smoothProgress, [0, 1], ["0px", "-180px"]);
  const glowY = useTransform(smoothProgress, [0, 1], ["12%", "78%"]);
  const progressHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Moving Ambient Gold Radial Light */}
      <motion.div
        style={shouldReduceMotion ? undefined : { top: glowY }}
        className="absolute left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-gold/18 blur-[140px]"
      />

      {/* Drifting Blueprint Coordinate Grid */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: blueprintY }}
        className="bg-arch-grid absolute -inset-48 opacity-65"
      />

      {/* Rotating Architectural Compass & Floor-Plan Reticle */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { rotate: compassRotate, scale: compassScale }
        }
        className="absolute -right-24 top-[18%] h-[420px] w-[420px] opacity-35 sm:h-[580px] sm:w-[580px]"
      >
        <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
          <circle cx="200" cy="200" r="188" stroke="#D4AF70" strokeWidth="1.4" strokeDasharray="8 8" />
          <circle cx="200" cy="200" r="145" stroke="#D4AF70" strokeWidth="1.1" />
          <circle cx="200" cy="200" r="95" stroke="#D4AF70" strokeWidth="1" strokeDasharray="4 6" />
          <rect x="112" y="112" width="176" height="176" stroke="#D4AF70" strokeWidth="1.2" />
          <line x1="200" y1="8" x2="200" y2="392" stroke="#D4AF70" strokeWidth="0.9" />
          <line x1="8" y1="200" x2="392" y2="200" stroke="#D4AF70" strokeWidth="0.9" />
          <path d="M200 130 L220 200 L200 270 L180 200 Z" stroke="#D4AF70" strokeWidth="1.3" fill="rgba(212,175,112,0.06)" />
        </svg>
      </motion.div>

      {/* Secondary Left Geometric Floor-Plan Ring */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { rotate: -scrollPx * 0.08, y: -(scrollPx * 0.06) % 240 }
        }
        className="absolute -left-28 top-[48%] h-[360px] w-[360px] opacity-25"
      >
        <svg viewBox="0 0 300 300" fill="none" className="h-full w-full">
          <rect x="30" y="30" width="240" height="240" stroke="#D4AF70" strokeWidth="1.1" />
          <rect x="65" y="65" width="170" height="170" stroke="#D4AF70" strokeWidth="1" strokeDasharray="5 5" />
          <circle cx="150" cy="150" r="55" stroke="#D4AF70" strokeWidth="1.2" />
        </svg>
      </motion.div>

      {/* Distant Architectural Skyline Layer */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { y: skylineBackY, x: skylineBackX }
        }
        className="absolute inset-x-[-8%] bottom-[-4%] h-[48vh] opacity-35"
      >
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          fill="none"
          className="h-full w-full"
        >
          <path
            d="M0 420 V250 H90 V170 H175 V420 M195 420 V130 L255 95 L315 130 V420 M345 420 V200 H445 V80 H530 V420 M565 420 V165 H685 V220 H765 V420 M805 420 V60 L875 28 L945 60 V420 M985 420 V180 H1105 V120 H1215 V420 M1245 420 V210 H1355 V150 H1440 V420"
            stroke="#D4AF70"
            strokeWidth="1.6"
            fill="rgba(212, 175, 112, 0.04)"
          />
          <line x1="255" y1="95" x2="255" y2="420" stroke="#D4AF70" strokeWidth="0.9" />
          <line x1="487" y1="80" x2="487" y2="420" stroke="#D4AF70" strokeWidth="0.9" />
          <line x1="875" y1="28" x2="875" y2="420" stroke="#D4AF70" strokeWidth="0.9" />
          <line x1="1160" y1="120" x2="1160" y2="420" stroke="#D4AF70" strokeWidth="0.9" />
        </svg>
      </motion.div>

      {/* Foreground Horizontal Parallax Wireframe Villas & Penthouses */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { x: skylineFrontX, y: skylineFrontY }
        }
        className="absolute inset-x-[-10%] bottom-[-8%] h-[36vh] opacity-40"
      >
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          fill="none"
          className="h-full w-full"
        >
          <rect x="60" y="150" width="230" height="170" stroke="#D4AF70" strokeWidth="1.4" fill="rgba(212,175,112,0.03)" />
          <rect x="38" y="130" width="274" height="20" stroke="#D4AF70" strokeWidth="1.6" />
          <path d="M510 320 V125 C510 88 545 62 590 62 H650 C695 62 730 88 730 125 V320" stroke="#D4AF70" strokeWidth="1.7" fill="rgba(212,175,112,0.04)" />
          <rect x="920" y="115" width="290" height="205" stroke="#D4AF70" strokeWidth="1.4" fill="rgba(212,175,112,0.03)" />
          <rect x="890" y="95" width="350" height="20" stroke="#D4AF70" strokeWidth="1.6" />
          <line x1="920" y1="205" x2="1210" y2="205" stroke="#D4AF70" strokeWidth="1" />
        </svg>
      </motion.div>

      {/* Right-Edge Elevation Scroll Indicator */}
      <div className="fixed right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold/80 [writing-mode:vertical-rl]">
          Elevation
        </span>
        <div className="h-40 w-[2px] bg-white/15">
          <motion.div
            style={{ height: progressHeight }}
            className="w-full bg-gold shadow-[0_0_14px_#D4AF70]"
          />
        </div>
      </div>
    </div>
  );
}
