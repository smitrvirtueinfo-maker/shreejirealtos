# Shreeji Realtors — Brand & Architectural Noir Design Guidelines

**Tagline:** *"Where Life Finds Its Address."*  
**Market:** Ahmedabad, Gujarat, India  
**Positioning:** Architectural Luxury Real Estate Consultancy

---

## 1. Brand Symbol & Logo System

The Shreeji Realtors identity pairs the geometric S+R monogram with a clean uppercase wordmark in signature Black and Architectural Orange (`public/branding/logos/shreeji-official-logo.png` and `shreeji-official-icon.png`).

### Asset Directory (`public/branding/`)
- `logos/shreeji-official-logo.png` — Primary horizontal lockup used in `BrandLogo`. On dark obsidian surfaces, render within a sharp warm-limestone plate (`bg-canvas rounded-[2px] ring-1 ring-white/15`) to preserve brand color fidelity and contrast.
- `logos/shreeji-official-icon.png` — Standalone geometric monogram icon.
- `logos/shreeji-horizontal-{dark,light,mono-dark}.{svg,png}`, `logos/shreeji-vertical-{dark,light}.{svg,png}`, `logos/shreeji-icon-{gold,dark,light}.{svg,png}` — Legacy/archival lockups retained in repository.
- `favicon/` — `favicon.svg`, `favicon-32x32.png`, `favicon-16x16.png`, `apple-touch-icon.png`.
- `social/` — `shreeji-avatar.svg`, `shreeji-avatar-1024.png`.

### Clear Space & Minimum Size
- Maintain minimum clear space equal to `0.5x` the monogram height around all sides of any lockup.
- Never redraw, re-skew, or invert the official PNG wordmark; place it on clean contrast plates when used over dark photography or obsidian headers.

---

## 2. Color System — *Architectural Noir*

Defined in `app/globals.css` (`@theme inline`) and `lib/tokens.ts`. Every foreground/background text pair meets WCAG AA (`>= 4.5:1` normal text, `>= 3:1` large text & UI components).

| Token | Name | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| `--color-obsidian` | Deep Obsidian | `#050505` | Hero canvas, headers, footers, dark gallery showcases |
| `--color-brand-black` | Architectural Black | `#0A0A0A` | Primary dark ink on light canvases |
| `--color-surface-charcoal` | Layered Charcoal | `#111113` | Elevated dark cards, advisory panels, search modal |
| `--color-surface-elevated` | Graphite Surface | `#18181C` | Interactive dark hover surfaces |
| `--color-canvas` | Warm Limestone | `#F5F2ED` | Primary warm off-white editorial sections |
| `--color-canvas-alt` | Travertine Stone | `#EBE6DE` | Secondary light bands & skeleton/marquee surfaces |
| `--color-surface` | Pure White | `#FFFFFF` | High-clarity dossier cards |
| `--color-brand-orange` | Signal Ember Orange | `#F1592C` | Dark-surface accents, hairlines, active highlights (`5.85:1` on `#0A0A0A`) |
| `--color-brand-orange-btn` | Architectural CTA Orange | `#C93B12` | Primary button fill with `#FFFFFF` text (`5.10:1` WCAG AA) |
| `--color-brand-orange-hover` | Deep Ember Hover | `#A82E0A` | Hover sweep fill on dark buttons (`6.15:1` with `#FFFFFF`) |
| `--color-brand-orange-ink` | Ink Orange | `#B8330D` | Orange eyebrows, links & numerals on `#F5F2ED` / `#FFFFFF` (`5.35:1` WCAG AA) |
| `--color-ember` | Muted Champagne Ember | `#D4A276` | Secondary dark-surface numerals & architectural labels (`8.70:1` on `#0A0A0A`) |
| `--color-ember-ink` | Bronze Ink | `#8C5530` | Secondary muted warm ink on light `#F5F2ED` (`5.44:1`) |
| `--color-slate` | Warm Slate | `#5C5852` | Body/metadata on light surfaces (`6.33:1` on `#F5F2ED`) |
| `--color-slate-light` | Pale Stone | `#B4AFA8` | Body/metadata on dark surfaces (`8.66:1` on `#111113`) |

---

## 3. Typography & Type Scale

- **Editorial Headings:** `Cormorant Garamond` (weights 400, 500, 600, 700, plus italic) via `next/font/google` (`--font-serif`).
  - **Hero Display (`.text-display-hero`):** `clamp(2.65rem, 5.4vw, 5.25rem)`, line-height `1.01`, tracking `-0.03em`. Mixed Roman and italic accent emphasis.
  - **Section Display (`.text-display-section`):** `clamp(2.05rem, 3.6vw, 3.5rem)`, line-height `1.06`, tracking `-0.025em`.
  - **Sub-Section Display (`.text-display-sub`):** `clamp(1.6rem, 2.5vw, 2.5rem)`, line-height `1.1`, tracking `-0.02em`.
  - **Card Display (`.text-display-card`):** `clamp(1.35rem, 1.8vw, 1.75rem)`, line-height `1.15`, tracking `-0.015em`.
- **Interface & Body:** `Inter` (weights 400, 500, 600) via `next/font/google` (`--font-sans`).
  - **Eyebrows:** `10px–11px` uppercase, `tracking-[0.22em]–[0.26em]`, paired with `1px` architectural rule and tabular index numerals (`01`, `02`, `03`).
  - **Tabular Numerals:** Enforce `.tabular-nums` on prices, areas (`sq.ft.`), phone numbers, coordinates, and index counters.

---

## 4. Shape, Surface & Motion Rules

- **Architectural Corners:** `rounded-[2px]` for buttons, inputs, image frames, and icon boxes; `rounded-[4px]` for cards, modals, and panels; `rounded-full` reserved strictly for small status chips/tags.
- **Depth & Texture:** `1px` hairlines (`border-black/12`, `border-white/12`), subtle SVG film-grain (`.bg-noir-grain`), crisp 80px architectural grids (`.bg-arch-grid`, `.bg-arch-grid-dark`), soft orange radial ambient glows, and directional obsidian vignettes.
- **Motion System:** `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-premium`), calm and restrained (no bounce). Animate compositor-only properties (`transform`, `opacity`, `clip-path`). Gate all pointer hover animations inside `@media (hover: hover) and (pointer: fine)`. Support `prefers-reduced-motion: reduce` and `forced-colors: active` on every component.

---

## 5. Tone of Voice & Content Integrity

- Measured, architectural, advisory, and rooted in Ahmedabad's micro-markets (Sindhu Bhavan Road, Ambli–Bopal, Prahlad Nagar, Science City, Thaltej & Shilaj, SG Highway & GIFT corridor).
- Never fabricate inventory, pricing, builder partnerships, awards, years in business, or client testimonials; preserve explicit Phase 1 development placeholders wherever live CRM data is pending.
