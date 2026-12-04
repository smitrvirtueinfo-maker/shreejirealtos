# Shreeji Realtors — Phase 1 Frontend Architecture

## Overview
Phase 1 delivers the complete public-facing Next.js App Router frontend, original brand identity, design system, and Phase 2-ready service layer for **Shreeji Realtors** (Ahmedabad, Gujarat).

## Directory Structure
- `app/` — 18 App Router pages (`/`, `/about`, `/properties`, `/properties/residential`, `/properties/commercial`, `/properties/[slug]`, `/projects`, `/projects/[slug]`, `/services`, `/partners`, `/team`, `/contact`, `/blog`, `/blog/[slug]`, `/3d-experience`, `/privacy-policy`, `/terms-and-conditions`, and `not-found.tsx`).
- `components/`
  - `branding/` — `BrandLogo.tsx`
  - `layout/` — `SiteFooter.tsx`, `PageHero.tsx`
  - `navigation/` — `SiteHeader.tsx`
  - `home/` — `HeroSection.tsx`
  - `property/` — `PropertyCard.tsx`, `PropertyExplorer.tsx`, `PropertyDetailView.tsx`
  - `projects/` — `ProjectCard.tsx`, `SpatialExperienceViewer.tsx`
  - `forms/` — `InquiryForm.tsx` (React Hook Form + Zod)
  - `shared/` — `FavoritesContext.tsx`, `MotionPrimitives.tsx`, `SectionHeader.tsx`, `PlaceholderNotice.tsx`
- `data/mockData.ts` — Centralized Phase 1 demonstration data & explicit placeholders.
- `types/real-estate.ts` — Strict TypeScript interfaces.
- `services/api.ts` — Async API abstraction layer ready for Phase 2 Laravel REST/JSON endpoints via `NEXT_PUBLIC_API_BASE_URL`.
- `lib/tokens.ts` & `lib/utils.ts` — Design tokens and class utilities.
- `public/branding/` — SVG & PNG logos, favicons, and social media avatar.
- `public/images/` — Curated architectural visuals.

## Phase 2 Laravel Integration
1. Set `NEXT_PUBLIC_API_BASE_URL=https://api.shreejirealtors.com/api/v1` in `.env.local`.
2. Update `services/api.ts` functions (`getProperties`, `getPropertyBySlug`, `getProjects`, `getBlogPosts`, `submitInquiry`) to fetch from Laravel endpoints instead of returning `MOCK_*` data.
3. No UI component refactoring is required because all components consume `types/real-estate.ts`.
