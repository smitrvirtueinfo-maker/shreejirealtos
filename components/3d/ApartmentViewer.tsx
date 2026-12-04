"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import Image from "next/image";
import { Maximize2, Minimize2, Compass } from "lucide-react";

const APARTMENT_ROOMS = [
  {
    id: "living",
    name: "Double-Height Living Pavilion",
    dimensions: "26'0\" × 18'6\" (481 sq.ft.)",
    camera: [5.5, 3.2, 6.5] as [number, number, number],
    target: [0, 1.2, 0] as [number, number, number],
    hotspot: [0, 1.8, 0] as [number, number, number],
    photo: "/images/residential-sanctuary.jpg",
    note: "Travertine flooring with floor-to-ceiling east-facing glazing.",
  },
  {
    id: "terrace",
    name: "Sky Veranda Deck",
    dimensions: "22'0\" × 8'6\" (187 sq.ft.)",
    camera: [6.5, 2.8, -5.5] as [number, number, number],
    target: [2.5, 1.0, -3.5] as [number, number, number],
    hotspot: [2.5, 1.4, -3.5] as [number, number, number],
    photo: "/images/hero-architecture.jpg",
    note: "Shaded outdoor sit-out overlooking landscaped courtyard.",
  },
  {
    id: "master",
    name: "Master Sanctuary Suite",
    dimensions: "18'0\" × 15'0\" (270 sq.ft.)",
    camera: [-6.0, 3.0, 5.0] as [number, number, number],
    target: [-3.2, 1.2, 1.5] as [number, number, number],
    hotspot: [-3.2, 1.6, 1.5] as [number, number, number],
    photo: "/images/ahmedabad-courtyard.jpg",
    note: "Private suite with walk-in wardrobe and acoustic separation.",
  },
];

function RoomCameraRig({
  room,
  controlsRef,
}: {
  room: (typeof APARTMENT_ROOMS)[number];
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(...room.camera));
  const tgt = useRef(new THREE.Vector3(...room.target));
  const moving = useRef(false);

  useEffect(() => {
    pos.current.set(...room.camera);
    tgt.current.set(...room.target);
    moving.current = true;
  }, [room]);

  useFrame((_, delta) => {
    if (!moving.current || !controlsRef.current) return;
    camera.position.lerp(pos.current, Math.min(1, delta * 4));
    controlsRef.current.target.lerp(tgt.current, Math.min(1, delta * 4));
    controlsRef.current.update();
    if (camera.position.distanceTo(pos.current) < 0.08) moving.current = false;
  });

  return null;
}

export function ApartmentViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [activeRoom, setActiveRoom] = useState(APARTMENT_ROOMS[0]);
  const [showPhoto, setShowPhoto] = useState(false);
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
          {APARTMENT_ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => {
                setActiveRoom(room);
                setShowPhoto(false);
              }}
              className={`border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                activeRoom.id === room.id
                  ? "border-gold bg-gold text-charcoal"
                  : "border-ivory/20 text-ivory/80 hover:border-gold"
              }`}
            >
              {room.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPhoto((p) => !p)}
            className="border border-gold/40 px-3 py-1.5 text-xs uppercase tracking-wider text-gold hover:bg-gold hover:text-charcoal"
          >
            {showPhoto ? "3D Spatial Volume" : "Interior Photography"}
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

      {showPhoto ? (
        <div className="relative h-[440px] w-full">
          <Image
            src={activeRoom.photo}
            alt={activeRoom.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="text-xs uppercase tracking-widest text-gold">
              {activeRoom.dimensions}
            </div>
            <h3 className="mt-1 font-editorial text-3xl">{activeRoom.name}</h3>
            <p className="mt-1 text-sm text-ivory/80">{activeRoom.note}</p>
          </div>
        </div>
      ) : (
        <div className="relative h-[440px] w-full">
          <Canvas camera={{ position: APARTMENT_ROOMS[0].camera, fov: 48 }}>
            <color attach="background" args={["#141618"]} />
            <ambientLight intensity={0.7} />
            <directionalLight position={[6, 10, 6]} intensity={1.1} />

            {/* Conceptual Architectural Apartment Floor Plate */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[10, 0.2, 8]} />
              <meshStandardMaterial color="#E6E0D4" roughness={0.7} />
            </mesh>
            {/* Living Volume */}
            <mesh position={[0, 1.4, 0]}>
              <boxGeometry args={[4.8, 2.6, 4.2]} />
              <meshStandardMaterial color="#F1592C" transparent opacity={0.28} />
            </mesh>
            {/* Master Suite Volume */}
            <mesh position={[-3.2, 1.1, 1.5]}>
              <boxGeometry args={[3.0, 2.0, 3.2]} />
              <meshStandardMaterial color="#85827C" transparent opacity={0.32} />
            </mesh>
            {/* Sky Veranda */}
            <mesh position={[2.5, 0.4, -3.5]}>
              <boxGeometry args={[4.2, 0.6, 1.8]} />
              <meshStandardMaterial color="#2c4a3e" transparent opacity={0.5} />
            </mesh>

            {/* Interactive Room Hotspots */}
            {APARTMENT_ROOMS.map((room) => (
              <Html key={room.id} position={room.hotspot} center>
                <button
                  type="button"
                  onClick={() => setActiveRoom(room)}
                  className={`whitespace-nowrap border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider shadow-lg transition-colors ${
                    activeRoom.id === room.id
                      ? "border-gold bg-gold text-charcoal"
                      : "border-gold/50 bg-charcoal/90 text-ivory hover:border-gold"
                  }`}
                >
                  {room.name}
                </button>
              </Html>
            ))}

            <RoomCameraRig room={activeRoom} controlsRef={controlsRef} />
            <OrbitControls ref={controlsRef} enableDamping maxPolarAngle={Math.PI / 2.1} />
          </Canvas>

          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 border border-gold/25 bg-charcoal/85 px-4 py-2.5 text-xs backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-gold" />
              <span className="font-semibold">{activeRoom.name}</span>
              <span className="text-gold">&bull; {activeRoom.dimensions}</span>
            </div>
            <span className="text-ivory/75">{activeRoom.note}</span>
          </div>
        </div>
      )}
    </div>
  );
}
