# Shreeji Realtors — Phase 4 Immersive 3D Experience & Performance Report

## 1. Architecture Overview
- **Engine**: Three.js + React Three Fiber (`@react-three/fiber`) + Drei (`@react-three/drei`).
- **Lazy Loading**: All 3D canvases (`BuildingViewer`, `ApartmentViewer`, `PanoramaViewer`) are loaded strictly on `/3d-experience` via `next/dynamic(..., { ssr: false })`. Zero Three.js code is bundled or executed on the homepage (`/`).
- **Backend Connection**: `/api/v1/3d-experience/{slug}` streams public `buildings → floors → units` hierarchy, `floor_plans`, published `three_d_assets`, and `virtual_tours` from MySQL without exposing any private customer or sales records.

## 2. Implemented Experiences
1. **3D Building Viewer & Floor/Unit Explorer** (`components/3d/BuildingViewer.tsx`):
   - OrbitControls (rotate, zoom, pan, touch gestures), 4 camera presets, reset camera, fullscreen toggle, and loading progress HUD.
   - Supports Draco-compressed `.glb`/`.gltf` models via `useGLTF(url, dracoDecoderUrl)`.
   - When no developer-provided `.glb` is attached, renders a clearly labeled **Demonstration Architectural Massing Model** driven by live Laravel building/floor/unit availability (`Available`, `Reserved`, `Sold`).
2. **Apartment Interior Viewer** (`components/3d/ApartmentViewer.tsx`):
   - Interactive room hotspots, camera transitions, room dimensions, interior photography toggle, and fullscreen mode.
3. **360° Virtual Tour** (`components/3d/PanoramaViewer.tsx`):
   - Equirectangular spherical projection with drag/touch navigation, scene switching, hotspots, and fullscreen mode.
4. **Admin 3D Studio** (`admin/app/3d-studio/page.tsx`):
   - Upload `.glb`/`.gltf` models, publish/unpublish 3D experiences, and manage 360° virtual tours.

## 3. Performance & Resilience
- **Bundle Isolation**: Three.js is code-split away from `/` and all non-3D routes.
- **Pixel Ratio Capping**: `dpr={[1, 2]}` prevents excessive GPU fill-rate on high-DPI mobile screens.
- **Draco Compression**: Enabled for `.glb`/`.gltf` assets to minimize geometry payload size.
- **Graceful Fallbacks**: `WebGLErrorBoundary` catches WebGL/model errors and renders high-resolution architectural photography & floor plans instead.
