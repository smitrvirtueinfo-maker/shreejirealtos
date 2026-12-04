"use client";

import React, { Suspense, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Maximize2, Minimize2 } from "lucide-react";

const PANORAMA_SCENES = [
  {
    id: "sky-lounge",
    label: "Penthouse Living & Terrace",
    image: "/images/residential-sanctuary.jpg",
    hotspots: [
      { pos: [12, 1, -8] as [number, number, number], label: "Double-Height Glazing" },
      { pos: [-10, -2, 10] as [number, number, number], label: "Travertine Stone Deck" },
    ],
  },
  {
    id: "courtyard-view",
    label: "Ahmedabad Courtyard Water Feature",
    image: "/images/ahmedabad-courtyard.jpg",
    hotspots: [
      { pos: [10, 0, 8] as [number, number, number], label: "Carved Stone Jaali" },
      { pos: [-12, -3, -6] as [number, number, number], label: "Reflecting Water Court" },
    ],
  },
  {
    id: "commercial-lobby",
    label: "Commercial Arrival Plaza",
    image: "/images/commercial-tower.jpg",
    hotspots: [
      { pos: [0, 3, -14] as [number, number, number], label: "Brushed Bronze Fins" },
    ],
  },
];

function PanoramaSphere({
  imageUrl,
  hotspots,
  onHotspotClick,
}: {
  imageUrl: string;
  hotspots: { pos: [number, number, number]; label: string }[];
  onHotspotClick: (label: string) => void;
}) {
  const texture = useTexture(imageUrl);

  return (
    <group>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[20, 48, 32]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
      {hotspots.map((hs) => (
        <Html key={hs.label} position={hs.pos} center>
          <button
            type="button"
            onClick={() => onHotspotClick(hs.label)}
            className="border border-gold bg-charcoal/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold shadow-lg hover:bg-gold hover:text-charcoal"
          >
            {hs.label}
          </button>
        </Html>
      ))}
    </group>
  );
}

export function PanoramaViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scene, setScene] = useState(PANORAMA_SCENES[0]);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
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

  return (
    <div ref={containerRef} className="border border-gold/30 bg-[#121416] text-ivory">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory/10 bg-charcoal-soft px-4 py-3">
        <div className="flex flex-wrap gap-2">
          {PANORAMA_SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setScene(s);
                setActiveHotspot(null);
              }}
              className={`border px-3 py-1.5 text-xs font-medium uppercase tracking-wider ${
                scene.id === s.id
                  ? "border-gold bg-gold text-charcoal"
                  : "border-ivory/20 text-ivory/80 hover:border-gold"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Toggle fullscreen"
          className="border border-ivory/20 p-1.5 hover:border-gold"
        >
          {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      <div className="relative h-[440px] w-full">
        <Canvas camera={{ position: [0, 0, 0.1], fov: 72 }}>
          <Suspense
            fallback={
              <Html center>
                <div className="bg-charcoal/90 px-4 py-2 text-xs text-gold uppercase tracking-widest">
                  Loading 360&deg; Scene...
                </div>
              </Html>
            }
          >
            <PanoramaSphere
              imageUrl={scene.image}
              hotspots={scene.hotspots}
              onHotspotClick={setActiveHotspot}
            />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            rotateSpeed={-0.45}
            enableDamping
          />
        </Canvas>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 border border-gold/25 bg-charcoal/85 px-4 py-2 text-xs">
          <span>
            {activeHotspot
              ? `Selected Hotspot: ${activeHotspot}`
              : `360° Panorama: ${scene.label}`}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-ivory/65">
            Drag or Touch to Look Around 360&deg;
          </span>
        </div>
      </div>
    </div>
  );
}
