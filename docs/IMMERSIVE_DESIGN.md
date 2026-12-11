# Shreeji Realtors — Immersive WebGL & Motion Architecture (`docs/IMMERSIVE_DESIGN.md`)

> Design ethos: **Architectural Noir, Now Alive** — obsidian (`#050505`), warm limestone (`#F5F2ED`), signal orange (`#F1592C` / `#C93B12`), and champagne ember (`#D4A276`), pairing editorial typography (`Cormorant Garamond` + `Inter`) with route-isolated WebGL, scroll choreography, and tactile real estate tools.

---

## 1. Motion & Scroll Foundation

- **Smooth Scroll + GSAP Ticker Sync** (`components/shared/ImmersiveContext.tsx`):
  - `Lenis` (`lerp: 0.085`, `wheelMultiplier: 0.92`, `touchMultiplier: 1.0`) drives `ScrollTrigger.update()` on scroll and shares `gsap.ticker` (`gsap.ticker.lagSmoothing(0)`).
  - Exposes `scrollVelocityRef`, `scrollProgressRef`, `scrollTo`, `preloaderDone`, and `effectsDisabled` (`prefers-reduced-motion || reduceEffects`).
  - Modals, drawers, and the property gallery lightbox attach `data-lenis-prevent` so Lenis never captures nested overflow scrolling.
- **Architectural Preloader** (`components/shared/ArchitecturalPreloader.tsx`):
  - Cold-load intro exclusively on `/` synced to font readiness, DOM load, and critical media with tabular counter (`00%`–`100%`), SVG monogram draw, and `clip-path` curtain reveal.
  - Bounded by `MOTION.preloader.maxWaitMs` (`2000ms`), never blocks crawlers, and skips immediately when `effectsDisabled` is true.
- **View Transitions & Shared Elements** (`components/shared/RouteTransition.tsx`):
  - Uses React 19 `<ViewTransition>` primitives (`RouteTransitionSurface`, `SharedElementTransition`, `SuspenseExitTransition`, `SuspenseEnterTransition`) for directional route transitions and property/project card-to-detail hero morphs (`transitionTypes={["nav-forward"]}`).
- **Typography & Micro-Interactions** (`components/shared/MotionPrimitives.tsx`, `components/shared/DistortionImage.tsx`, `components/shared/ArchitecturalCursor.tsx`):
  - `SplitTextReveal` (`words` | `chars` | `block`), `ClipPathWipe` dark ↔ light wipes, velocity-reactive `ArchitecturalMarquee`, hover SVG turbulence displacement (`DistortionImage`), and custom velocity cursor (`Explore`, `Drag`, `View 360°`, `Open`, `Inspect`) gated behind `(hover: hover) and (pointer: fine)`.

---

## 2. WebGL Scene Inventory & Lazy-Loading Boundaries

Zero Three.js, `@react-three/fiber`, or `@react-three/drei` modules are statically imported into `app/layout.tsx` or any non-3D route (`/about`, `/blog`, `/contact`, `/properties`, `/services`, `/partners`, `/team`). Every 3D scene lives inside `"use client"` wrappers loaded exclusively via `next/dynamic(..., { ssr: false })`:

| Scene File | Dynamic Wrapper | Primary Route(s) | Purpose & Visual Logic |
| --- | --- | --- | --- |
| `components/3d/HeroArchitecturalScene.tsx` | `components/home/HeroSection.tsx` | `/` | Procedural architectural tower + courtyard villa + carved jaali + instanced floor slabs/fins/windows that assemble with scroll progress while transitioning Day → Golden Dusk → Noir Night with window illumination. |
| `components/3d/PersistentNoirScene.tsx` | `components/home/PersistentNoirBackdrop.tsx` | `/` (idle-mounted) | Atmospheric obsidian architectural monolith active below the hero fold, shifting elevation with page scroll progress. |
| `components/map/AhmedabadGoogleMap.tsx` | `components/home/AhmedabadCorridorExplorer.tsx` | `/` | Live Google Maps integration (`Google Maps JS SDK` multi-polygon boundary highlights when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is provided, with keyless Google Maps Embed fallback) covering all 6 Ahmedabad corridors & geodesic distances (`lib/ahmedabadGeo.ts`). |
| `components/3d/ProjectSpatialExplorer.tsx` | `components/projects/ProjectSpatialSection.tsx` & `/3d-experience` | `/projects/[slug]`, `/3d-experience` | Multi-building massing & floor slicing viewer with API availability colors (`available`, `reserved`, `sold`), unit inspection, and floor plan dialog. |
| `components/3d/ApartmentWalkthroughScene.tsx` | `components/experience/WalkthroughExperience.tsx` | `/3d-experience` | Interior pavilion volume with clickable `VirtualTourHotspot` camera fly-to targets and Daylight / Night illumination toggle. |
| `components/3d/PanoramaSphereScene.tsx` | `components/experience/WalkthroughExperience.tsx` | `/3d-experience` | Reverse-sphere 360° equirectangular panorama viewer supporting procedural sky-courtyard maps, external uploaded 360° images, Day/Night moods, and touch gyroscope look. |

---

## 3. Draco & 3D Asset Pipeline

- **Self-Hosted Decoders**: Three.js Draco WASM/JS decoders reside at `public/draco/` (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`) and are passed explicitly to `useGLTF(url, "/draco/")` inside `ProjectSpatialExplorer.tsx`.
- **Safe Asset Loading Guard**: Because placeholder database seeders may populate `ThreeDAsset.file_url` with preview `.jpg` URLs, `ProjectSpatialExplorer.tsx` only invokes `useGLTF` when `asset.isActive && !asset.isDemoModel && /\.(glb|gltf)(\?.*)?$/i.test(asset.fileUrl)`. Otherwise it falls back cleanly to the procedural API-driven massing hierarchy without failing or fabricating external models.
- **Recommended Production Model Budgets** (when uploading real builder models in Laravel Admin):
  - Format: `.glb` with Draco geometry compression (`EXT_meshopt_compression` or `KHR_draco_mesh_compression`).
  - Polygon count: `< 60,000` triangles for exterior building massing; `< 90,000` triangles for furnished apartment interior studies.
  - Payload size: target `< 3 MB` per compressed `.glb`, textures capped at `1024×1024` WebP/KTX2, equirectangular 360° panoramas `4096×2048` WebP (`< 1.5 MB`).
- **Frame Sequence Assets**: Hero frame-sequence fallback retains `public/frames/hero-hd/` (42 MB) and `public/frames/hero-mobile/` (17 MB) for the toggleable scrub-canvas fallback. Unused legacy `/frames/hd` and `/frames/mobile` sequences were removed.

---

## 4. Quality Tuning, Performance & Resilience Controls

- **Quality & DPR Constants (`lib/tokens.ts` -> `IMMERSIVE_QUALITY`)**:
  - Standard hardware tier: `dpr: [1, 2]`.
  - Low-memory/low-core tier (`detectWebGLCapability().tier === "low"` in `components/3d/webglSupport.ts`) or degraded FPS state: `dprLow: [1, 1.25]` with shadows disabled.
  - Every `<Canvas>` mounts `<PerformanceMonitor>` (`@react-three/drei`) to automatically downgrade quality/shadows on sustained frame drops.
- **Offscreen & Hidden-Tab GPU Pausing (`components/3d/useSceneActive.ts`)**:
  - Combines `IntersectionObserver` (`rootMargin: "120px 0px"`) and `document.visibilitychange` (`!document.hidden`) so `frameloop` flips between `"always"` and `"never"` whenever a canvas leaves the viewport or the browser tab loses focus.
- **Error Boundaries & Context-Loss Recovery (`components/3d/WebGLErrorBoundary.tsx`)**:
  - Every WebGL `<Canvas>` wraps children in `WebGLErrorBoundary` AND binds a `webglcontextlost` event listener (`event.preventDefault()`) to swap immediately to photography/SVG schematic/frame-sequence fallbacks.
- **Accessibility & User Toggle (`components/shared/ReduceEffectsToggle.tsx`)**:
  - Respects OS `@media (prefers-reduced-motion: reduce)` everywhere and exposes an interactive `Reduce Motion / Effects` toggle in header & footer (`localStorage` key `shreeji_reduce_effects` + `<html data-reduce-effects="true">` attribute).
  - Hover transforms, curtain wipes, cursor tracking, distortion filters, and `3D` scene mounts are all bypassed cleanly in reduced-effects mode without hiding any semantic HTML, copy, listings, or booking controls.
