"use client";

import React, { Suspense, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, useTexture } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Trees,
  Sofa,
  BedDouble,
  Building2,
  Sparkles,
  Globe,
  Box,
} from "lucide-react";
import type { Project } from "@/types/real-estate";
import { cn } from "@/lib/utils";

export interface ProjectZone {
  id: string;
  label: string;
  subtitle: string;
  dimensions: string;
  details: string;
  camera: [number, number, number];
  target: [number, number, number];
  hotspot: [number, number, number];
  panoramaImage: string;
}

const PROJECT_ZONES: ProjectZone[] = [
  {
    id: "overview",
    label: "360° Overview",
    subtitle: "Full Architectural Campus",
    dimensions: "Master Site & Elevation",
    details:
      "Orbit 360° around the cantilevered travertine volumes, shaded verandas, and landscaped arrival court.",
    camera: [17, 10, 18],
    target: [0, 2.2, 0],
    hotspot: [0, 7.2, 0],
    panoramaImage: "/images/hero-architecture.jpg",
  },
  {
    id: "gardens",
    label: "Gardens & Pool",
    subtitle: "Landscaped Courtyard & Water Court",
    dimensions: "Central Reflecting Pool & Native Flora",
    details:
      "Stepped travertine garden terraces, Frangipani & courtyard trees, stone walkways, and infinity reflecting pool.",
    camera: [9, 3.2, 11],
    target: [3.5, 0.6, 5.5],
    hotspot: [3.5, 1.8, 5.5],
    panoramaImage: "/images/ahmedabad-courtyard.jpg",
  },
  {
    id: "living",
    label: "Living Interior",
    subtitle: "Double-Height Living Pavilion",
    dimensions: "26'0\" × 18'6\" • 22 ft Clear Volume",
    details:
      "Travertine stone flooring, curved bouclé seating, warm teak ceiling soffits, and floor-to-ceiling terrace glazing.",
    camera: [-2.2, 2.6, 5.8],
    target: [-1.5, 1.5, 0],
    hotspot: [-1.5, 2.5, 0.5],
    panoramaImage: "/images/residential-sanctuary.jpg",
  },
  {
    id: "master",
    label: "Master Suite",
    subtitle: "Upper-Level Private Sanctuary",
    dimensions: "18'0\" × 15'0\" + Walk-In & Deck",
    details:
      "Acoustic-insulated upper suite overlooking the landscaped canopy with private balcony and warm ambient cove lighting.",
    camera: [5.5, 5.2, 4.5],
    target: [2.2, 4.0, -0.5],
    hotspot: [2.2, 4.8, -0.5],
    panoramaImage: "/images/residential-sanctuary.jpg",
  },
  {
    id: "amenities",
    label: "Terrace & Amenities",
    subtitle: "Sky Deck, Lounge & Clubhouse",
    dimensions: "Outdoor Firepit & Residents' Club",
    details:
      "Open-air sky veranda with stone firepit, poolside cabanas, wellness studio, and 24/7 concierge arrival lobby.",
    camera: [-9.5, 4.5, -8.5],
    target: [-3.5, 2.2, -3.5],
    hotspot: [-3.8, 3.5, -3.5],
    panoramaImage: "/images/hero-architecture.jpg",
  },
];

function ZoneCameraRig({
  zone,
  controlsRef,
}: {
  zone: ProjectZone;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...zone.camera));
  const desiredTarget = useRef(new THREE.Vector3(...zone.target));
  const animating = useRef(false);

  useEffect(() => {
    desiredPos.current.set(...zone.camera);
    desiredTarget.current.set(...zone.target);
    animating.current = true;
  }, [zone]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    camera.position.lerp(desiredPos.current, Math.min(1, delta * 3.8));
    controlsRef.current.target.lerp(desiredTarget.current, Math.min(1, delta * 3.8));
    controlsRef.current.update();
    if (camera.position.distanceTo(desiredPos.current) < 0.08) {
      animating.current = false;
    }
  });

  return null;
}

function StylizedTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 1.6, 8]} />
        <meshStandardMaterial color="#5C4A38" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#3E5C3E" roughness={0.8} />
      </mesh>
      <mesh position={[0.55, 1.75, 0.35]}>
        <dodecahedronGeometry args={[0.68, 1]} />
        <meshStandardMaterial color="#4D6F48" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Architectural360Scene({
  activeZone,
  onSelectZone,
}: {
  activeZone: ProjectZone;
  onSelectZone: (zone: ProjectZone) => void;
}) {
  return (
    <group>
      {/* Ground Estate Lawn */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[30, 0.3, 24]} />
        <meshStandardMaterial color="#2D3B2C" roughness={0.95} />
      </mesh>

      {/* Travertine Courtyard Plinth */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[16, 0.25, 12]} />
        <meshStandardMaterial color="#DCD4C6" roughness={0.65} />
      </mesh>

      {/* Infinity Reflecting Pool & Garden Court */}
      <mesh position={[3.6, 0.2, 5.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.5, 4.2]} />
        <meshStandardMaterial color="#1D4450" roughness={0.1} metalness={0.55} />
      </mesh>
      {/* Poolside Stepped Garden Planters */}
      <mesh position={[-3.2, 0.22, 5.5]}>
        <boxGeometry args={[4.4, 0.35, 3.2]} />
        <meshStandardMaterial color="#3D593C" roughness={0.85} />
      </mesh>
      <StylizedTree position={[-4.5, 0.2, 6.2]} />
      <StylizedTree position={[7.8, 0.1, 4.5]} />
      <StylizedTree position={[-7.2, 0.1, -3.5]} />
      <StylizedTree position={[6.5, 0.1, -5.2]} />

      {/* Ground Floor Architectural Slab & Living Pavilion (Open-Glass Interior) */}
      <mesh position={[-1.5, 0.25, 0]}>
        <boxGeometry args={[7.2, 0.2, 6.2]} />
        <meshStandardMaterial color="#EAE3D5" roughness={0.5} />
      </mesh>
      {/* Living Room Curved Sofa & Coffee Table */}
      <mesh position={[-1.5, 0.6, 0.2]}>
        <boxGeometry args={[2.4, 0.5, 1.0]} />
        <meshStandardMaterial color="#D4C7B2" roughness={0.7} />
      </mesh>
      <mesh position={[-1.5, 0.5, 1.5]}>
        <boxGeometry args={[1.2, 0.3, 0.8]} />
        <meshStandardMaterial color="#8A6B4A" roughness={0.5} />
      </mesh>
      {/* Warm Interior Back Wall & Teak Columns */}
      <mesh position={[-1.5, 1.85, -2.9]}>
        <boxGeometry args={[7.2, 3.0, 0.25]} />
        <meshStandardMaterial color="#F6F3ED" roughness={0.6} />
      </mesh>
      <mesh position={[-4.9, 1.85, 0]}>
        <boxGeometry args={[0.25, 3.0, 6.0]} />
        <meshStandardMaterial color="#C6A46B" metalness={0.35} roughness={0.4} />
      </mesh>
      {/* Glass Curtain Wall */}
      <mesh position={[-1.5, 1.85, 3.0]}>
        <boxGeometry args={[6.8, 2.9, 0.08]} />
        <meshStandardMaterial color="#9EC5D6" transparent opacity={0.22} roughness={0.1} />
      </mesh>

      {/* Upper Level Master Suite & Cantilevered Sky Deck */}
      <mesh position={[1.2, 3.45, -0.5]}>
        <boxGeometry args={[9.2, 0.28, 7.2]} />
        <meshStandardMaterial color="#DFD6C7" roughness={0.55} />
      </mesh>
      <mesh position={[2.2, 4.7, -0.5]}>
        <boxGeometry args={[4.8, 2.2, 4.6]} />
        <meshStandardMaterial color="#F6F3ED" transparent opacity={0.82} roughness={0.5} />
      </mesh>
      {/* Master Bed Volume */}
      <mesh position={[2.2, 3.9, -0.5]}>
        <boxGeometry args={[2.0, 0.55, 2.2]} />
        <meshStandardMaterial color="#C6A46B" roughness={0.6} />
      </mesh>
      {/* Roof Canopy */}
      <mesh position={[1.2, 5.95, -0.5]}>
        <boxGeometry args={[9.8, 0.24, 7.6]} />
        <meshStandardMaterial color="#222528" roughness={0.6} />
      </mesh>

      {/* Sky Terrace & Clubhouse Amenities Wing */}
      <mesh position={[-3.8, 1.6, -3.5]}>
        <boxGeometry args={[4.2, 2.6, 3.8]} />
        <meshStandardMaterial color="#272A2E" roughness={0.65} />
      </mesh>
      {/* Outdoor Terrace Firepit Lounge */}
      <mesh position={[-3.5, 0.55, 3.6]}>
        <cylinderGeometry args={[0.6, 0.7, 0.4, 16]} />
        <meshStandardMaterial color="#C6A46B" roughness={0.4} />
      </mesh>

      {/* Interactive 3D Hotspots */}
      {PROJECT_ZONES.map((zone) => {
        const active = activeZone.id === zone.id;
        return (
          <Html key={zone.id} position={zone.hotspot} center>
            <button
              type="button"
              onClick={() => onSelectZone(zone)}
              className={cn(
                "whitespace-nowrap border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider shadow-xl transition-all",
                active
                  ? "border-white bg-brand-orange-btn text-white scale-105"
                  : "border-brand-orange/70 bg-black/90 text-white hover:border-brand-orange hover:text-brand-orange"
              )}
            >
              {zone.label}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

function Panorama360Sphere({ imageUrl }: { imageUrl: string }) {
  const texture = useTexture(imageUrl);
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[20, 48, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

interface Project360WorldProps {
  project: Project;
  initialZoneId?: string;
}

export function Project360World({ project, initialZoneId }: Project360WorldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const initialZone =
    PROJECT_ZONES.find((z) => z.id === initialZoneId) ?? PROJECT_ZONES[0];
  const [activeZone, setActiveZone] = useState<ProjectZone>(initialZone);
  const [viewMode, setViewMode] = useState<"3d-world" | "360-photo">("3d-world");
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
      setFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setFullscreen(false);
    }
  };

  const zoneIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    overview: Building2,
    gardens: Trees,
    living: Sofa,
    master: BedDouble,
    amenities: Sparkles,
  };

  return (
    <div
      ref={containerRef}
      className="flex flex-col overflow-hidden border border-gold/30 bg-[#121416] text-ivory"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/10 bg-charcoal-soft px-4 py-3">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
            Interactive 360&deg; 3D Project Experience
          </span>
          <h3 className="font-editorial text-xl font-medium text-ivory sm:text-2xl">
            {project.name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("3d-world")}
            className={cn(
              "inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider",
              viewMode === "3d-world"
                ? "border-gold bg-gold text-charcoal"
                : "border-ivory/20 text-ivory/80 hover:border-gold"
            )}
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D Campus &amp; Rooms</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("360-photo")}
            className={cn(
              "inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider",
              viewMode === "360-photo"
                ? "border-gold bg-gold text-charcoal"
                : "border-ivory/20 text-ivory/80 hover:border-gold"
            )}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>360&deg; Photo Panorama</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveZone({ ...PROJECT_ZONES[0] })}
            title="Reset camera"
            className="inline-flex items-center gap-1 border border-ivory/20 px-2.5 py-1.5 text-xs uppercase hover:border-gold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="border border-ivory/20 p-1.5 hover:border-gold"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Zone Navigation Strip */}
      <div className="flex gap-2 overflow-x-auto border-b border-ivory/10 bg-charcoal px-4 py-2.5">
        {PROJECT_ZONES.map((z) => {
          const Icon = zoneIcons[z.id] ?? Building2;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZone(z)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors",
                activeZone.id === z.id
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-ivory/15 text-ivory/75 hover:border-gold/50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{z.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main 3D Canvas + Details Sidebar */}
      <div className="grid lg:grid-cols-12">
        <div className="relative h-[420px] sm:h-[500px] lg:col-span-8">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{
              position: viewMode === "360-photo" ? [0, 0, 0.1] : activeZone.camera,
              fov: viewMode === "360-photo" ? 72 : 45,
            }}
          >
            <color attach="background" args={["#121416"]} />
            <ambientLight intensity={0.7} />
            <directionalLight position={[14, 18, 12]} intensity={1.2} castShadow />
            <directionalLight position={[-10, 8, -10]} intensity={0.45} color="#C6A46B" />

            <Suspense
              fallback={
                <Html center>
                  <div className="bg-charcoal/90 px-4 py-2 text-xs uppercase tracking-widest text-gold">
                    Loading 360&deg; 3D Project...
                  </div>
                </Html>
              }
            >
              {viewMode === "360-photo" ? (
                <Panorama360Sphere imageUrl={activeZone.panoramaImage} />
              ) : (
                <>
                  <Architectural360Scene
                    activeZone={activeZone}
                    onSelectZone={setActiveZone}
                  />
                  <ZoneCameraRig zone={activeZone} controlsRef={controlsRef} />
                </>
              )}
            </Suspense>

            <OrbitControls
              ref={controlsRef}
              enableDamping
              dampingFactor={0.07}
              enableZoom={viewMode === "3d-world"}
              enablePan={viewMode === "3d-world"}
              rotateSpeed={viewMode === "360-photo" ? -0.45 : 0.7}
              maxPolarAngle={viewMode === "3d-world" ? Math.PI / 2.02 : Math.PI}
              minDistance={3}
              maxDistance={32}
            />
          </Canvas>

          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 bg-charcoal/80 px-3 py-2 text-[10px] uppercase tracking-wider text-ivory/75 backdrop-blur-xs">
            <span>Drag / Touch: 360&deg; Look &amp; Orbit</span>
            <span>Scroll / Pinch: Zoom &bull; Click Hotspots to Fly to Rooms &amp; Gardens</span>
          </div>
        </div>

        {/* Project & Active Zone Details Panel */}
        <aside className="flex flex-col justify-between border-t border-ivory/10 bg-charcoal-soft p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                {activeZone.subtitle}
              </span>
              <h4 className="mt-1 font-editorial text-2xl font-medium text-ivory">
                {activeZone.label}
              </h4>
              <p className="mt-1 text-xs font-medium text-gold/90">
                {activeZone.dimensions}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-ivory/75">
                {activeZone.details}
              </p>
            </div>

            <div className="border-t border-ivory/10 pt-4">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-stone">
                Project Details
              </div>
              <dl className="mt-2 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-stone">Locality</dt>
                  <dd className="text-ivory">{project.locality}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Configurations</dt>
                  <dd className="text-ivory">{project.configurations}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Area Range</dt>
                  <dd className="text-ivory">{project.areaRange}</dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-ivory/10 pt-4">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-stone">
                Included Amenities
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.amenities.map((am) => (
                  <span
                    key={am}
                    className="border border-ivory/15 bg-charcoal px-2 py-1 text-[10px] text-ivory/80"
                  >
                    {am}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-ivory/10 pt-3 text-[10px] text-stone">
            Interactive 360&deg; spatial demonstration for {project.name}.
          </div>
        </aside>
      </div>
    </div>
  );
}
