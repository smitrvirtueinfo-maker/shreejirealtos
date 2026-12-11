export const BRAND_COLORS = {
  obsidian: "#050505",
  brandBlack: "#0A0A0A",
  brandBlackSoft: "#111113",
  surfaceElevated: "#18181C",
  brandOrange: "#F1592C",
  brandOrangeButton: "#C93B12",
  brandOrangeHover: "#A82E0A",
  brandOrangeInk: "#B8330D",
  ember: "#D4A276",
  emberInk: "#8C5530",
  white: "#FFFFFF",
  canvas: "#F5F2ED",
  canvasAlt: "#EBE6DE",
  slate: "#5C5852",
  slateLight: "#B4AFA8",
  borderLight: "rgba(10, 10, 10, 0.12)",
  borderDark: "rgba(255, 255, 255, 0.12)",
} as const;

export const TYPOGRAPHY = {
  editorial: "var(--font-serif)",
  body: "var(--font-sans)",
  scale: {
    hero: "clamp(2.65rem, 5.4vw, 5.25rem)",
    section: "clamp(2.05rem, 3.6vw, 3.5rem)",
    subSection: "clamp(1.6rem, 2.5vw, 2.5rem)",
    card: "clamp(1.35rem, 1.8vw, 1.75rem)",
  },
} as const;

export const SPACING = {
  sectionY: "py-20 md:py-28 lg:py-36",
  sectionYCompact: "py-14 md:py-20 lg:py-24",
  container: "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12",
  containerNarrow: "mx-auto w-full max-w-4xl px-5 sm:px-8",
} as const;

export const RADII = {
  none: "rounded-none",
  frame: "rounded-[2px]",
  subtle: "rounded-[4px]",
  card: "rounded-[4px]",
  pill: "rounded-full",
} as const;

export const SHADOWS = {
  card: "0 14px 36px -22px rgba(10, 10, 10, 0.16)",
  cardHover: "0 24px 52px -20px rgba(10, 10, 10, 0.24)",
  cardHoverDark:
    "0 28px 60px -20px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(241, 89, 44, 0.35)",
  orangeGlow: "0 16px 38px -12px rgba(241, 89, 44, 0.45)",
  floating: "0 28px 70px -18px rgba(0, 0, 0, 0.45)",
} as const;

export const MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  easeCss: "cubic-bezier(0.22, 1, 0.36, 1)",
  easeGsap: "power3.out",
  easeInOut: [0.65, 0, 0.35, 1] as const,
  durations: {
    fast: 0.18,
    base: 0.35,
    slow: 0.75,
    curtain: 0.85,
  },
  lenis: {
    lerp: 0.085,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.0,
  },
  springs: {
    cursor: { stiffness: 460, damping: 34, mass: 0.22 },
    cursorLabel: { stiffness: 340, damping: 28, mass: 0.28 },
    magnetic: { stiffness: 260, damping: 24, mass: 0.4 },
    tilt: { stiffness: 220, damping: 28, mass: 0.5 },
  },
  splitText: {
    staggerLine: 0.075,
    staggerWord: 0.032,
    staggerChar: 0.015,
    duration: 0.72,
  },
  preloader: {
    minDurationMs: 620,
    maxWaitMs: 2000,
    curtainMs: 680,
  },
  viewTransition: {
    morphMs: 420,
    exitMs: 160,
    enterMs: 240,
    slideMs: 420,
  },
} as const;

export const IMMERSIVE_QUALITY = {
  dpr: [1, 2] as const,
  dprLow: [1, 1.25] as const,
  fpsDowngradeThreshold: 40,
  cursorLabels: {
    explore: "Explore",
    drag: "Drag",
    "360": "View 360°",
    open: "Open",
    view: "Inspect",
  },
} as const;

export const BREAKPOINTS = {
  xs: 360,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;
