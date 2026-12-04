export const BRAND_COLORS = {
  brandBlack: "#0A0A0A",
  brandBlackSoft: "#141416",
  brandOrange: "#F1592C",
  brandOrangeButton: "#DF4518",
  brandOrangeHover: "#C93B12",
  brandOrangeInk: "#C23810",
  white: "#FFFFFF",
  canvas: "#F5F5F7",
  canvasAlt: "#EBEBEE",
  slate: "#52525B",
  slateLight: "#A1A1AA",
  borderLight: "rgba(10, 10, 10, 0.1)",
  borderDark: "rgba(255, 255, 255, 0.14)",
} as const;

export const TYPOGRAPHY = {
  editorial: "var(--font-serif)",
  body: "var(--font-sans)",
} as const;

export const SPACING = {
  sectionY: "py-20 md:py-28 lg:py-32",
  sectionYCompact: "py-14 md:py-20",
  container: "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12",
} as const;

export const RADII = {
  none: "rounded-none",
  subtle: "rounded-sm",
  card: "rounded-xl",
  pill: "rounded-full",
} as const;

export const SHADOWS = {
  card: "0 12px 32px -18px rgba(0, 0, 0, 0.12)",
  cardHover: "0 22px 48px -18px rgba(0, 0, 0, 0.18)",
  floating: "0 24px 60px -15px rgba(0, 0, 0, 0.22)",
} as const;

export const BREAKPOINTS = {
  xs: 320,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;
