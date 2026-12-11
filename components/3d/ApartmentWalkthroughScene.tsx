"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import type { VirtualTourHotspot } from "@/types/real-estate";
import { IMMERSIVE_QUALITY } from "@/lib/tokens";
import { detectWebGLCapability } from "@/components/3d/webglSupport";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";

export type WalkthroughLightingMode = "day" | "night";

function WalkthroughApartmentStage({
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  lightingMode,
  cameraCommandVersion,
}: {
  hotspots: VirtualTourHotspot[];
  activeHotspotId: string;
  onSelectHotspot: (hotspot: VirtualTourHotspot) => void;
  lightingMode: WalkthroughLightingMode;
  cameraCommandVersion: number;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const animRef = useRef({
    animating: true,
    userInteracting: false,
    targetPos: new THREE.Vector3(3.2, 2.1, 3.6),
    targetLook: new THREE.Vector3(0.0, 1.1, 0.0),
  });

  const activeHotspot = useMemo(
    () => hotspots.find((h) => h.id === activeHotspotId) ?? hotspots[0],
    [hotspots, activeHotspotId]
  );

  useEffect(() => {
    if (!activeHotspot) return;
    animRef.current.targetPos.set(...activeHotspot.cameraPosition);
    animRef.current.targetLook.set(...activeHotspot.cameraTarget);
    animRef.current.animating = true;
  }, [activeHotspot, cameraCommandVersion]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (!animRef.current.animating || animRef.current.userInteracting) return;

    const dt = Math.min(0.05, delta);
    const alpha = 1 - Math.exp(-dt * 4.1);
    state.camera.position.lerp(animRef.current.targetPos, alpha);
    controls.target.lerp(animRef.current.targetLook, alpha);
    controls.update();

    if (
      state.camera.position.distanceTo(animRef.current.targetPos) < 0.035 &&
      controls.target.distanceTo(animRef.current.targetLook) < 0.035
    ) {
      animRef.current.animating = false;
    }
  });

  const isNight = lightingMode === "night";

  return (
    <>
      <color attach="background" args={[isNight ? "#06070c" : "#d9d2c7"]} />
      <fogExp2 attach="fog" args={[isNight ? "#06070c" : "#d9d2c7", isNight ? 0.035 : 0.022]} />

      {/* Atmospheric Daylight vs Twilight Night Illumination */}
      <ambientLight
        intensity={isNight ? 0.42 : 0.92}
        color={isNight ? "#8da3bf" : "#fff7ec"}
      />
      <directionalLight
        position={isNight ? [-6, 8, -5] : [8, 11, 6]}
        intensity={isNight ? 0.55 : 1.75}
        color={isNight ? "#7b9dc2" : "#ffeed8"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Interior Cove & Feature Pendants */}
      <pointLight
        position={[0, 3.1, 0.2]}
        intensity={isNight ? 5.2 : 1.4}
        distance={9}
        decay={1.8}
        color="#ffbd78"
      />
      <pointLight
        position={[-2.8, 2.3, 1.8]}
        intensity={isNight ? 3.2 : 0.6}
        distance={6}
        decay={1.8}
        color="#F1592C"
      />
      <pointLight
        position={[2.5, 2.2, -1.6]}
        intensity={isNight ? 2.6 : 0.7}
        distance={6.5}
        decay={1.8}
        color="#D4A276"
      />

      {/* Honed Travertine / Limestone Residence Floor Plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[10.8, 8.2, 0.24]} />
        <meshStandardMaterial
          color={isNight ? "#22201d" : "#dfd8cc"}
          roughness={0.55}
          metalness={0.08}
        />
      </mesh>

      {/* Cantilevered Sky Deck Rim */}
      <mesh position={[3.35, -0.02, -0.4]} receiveShadow>
        <boxGeometry args={[4.2, 0.22, 6.2]} />
        <meshStandardMaterial color="#3c3228" roughness={0.68} />
      </mesh>

      {/* Reflective Plunge Water Court on Deck */}
      <mesh position={[3.5, 0.095, -1.55]}>
        <boxGeometry args={[2.55, 0.04, 3.1]} />
        <meshStandardMaterial
          color={isNight ? "#0d232b" : "#1d4554"}
          roughness={0.14}
          metalness={0.78}
        />
      </mesh>

      {/* Double-Height Living Ceiling Overhang & Timber Baffles */}
      <mesh position={[-0.6, 3.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 0.22, 7.6]} />
        <meshStandardMaterial color={isNight ? "#151417" : "#ebe6dc"} roughness={0.65} />
      </mesh>
      {[-3.2, -2.0, -0.8, 0.4, 1.6, 2.8].map((xPos) => (
        <mesh key={`baffle-${xPos}`} position={[xPos, 3.48, 0]}>
          <boxGeometry args={[0.14, 0.14, 7.2]} />
          <meshStandardMaterial
            color="#5c3f2b"
            emissive={isNight ? "#3d220e" : "#000000"}
            emissiveIntensity={isNight ? 0.35 : 0}
            roughness={0.6}
          />
        </mesh>
      ))}

      {/* Core Feature Stone Spine Wall */}
      <mesh position={[-1.4, 1.82, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 3.5, 0.26]} />
        <meshStandardMaterial color={isNight ? "#1f1d1b" : "#b9b0a3"} roughness={0.82} />
      </mesh>

      {/* Western Entrance / Foyer Screening Wall with Carved Bronze Jaali Fins */}
      <mesh position={[-4.4, 1.82, 0.8]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 3.5, 5.2]} />
        <meshStandardMaterial color="#252321" roughness={0.78} />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2, 2.0, 2.8].map((zOff) => (
        <mesh key={`fin-${zOff}`} position={[1.95, 1.8, zOff]} castShadow>
          <boxGeometry args={[0.08, 3.4, 0.24]} />
          <meshStandardMaterial color="#b38252" roughness={0.35} metalness={0.65} />
        </mesh>
      ))}

      {/* Perimeter Glass Balustrade overlooking Sunset Corridor */}
      <mesh position={[5.35, 0.56, -0.4]}>
        <boxGeometry args={[0.06, 0.95, 6.1]} />
        <meshStandardMaterial
          color="#a8c0c9"
          transparent
          opacity={0.28}
          roughness={0.1}
          metalness={0.45}
        />
      </mesh>

      {/* Minimalist Architectural Lounge Volume (Sofa, Plinth Table, Bed Platform) */}
      <group position={[0.1, 0.12, 0.35]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <boxGeometry args={[2.5, 0.42, 1.05]} />
          <meshStandardMaterial color={isNight ? "#2b2824" : "#f2eee6"} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.22, 1.25]} castShadow>
          <boxGeometry args={[1.45, 0.26, 0.85]} />
          <meshStandardMaterial color="#181615" roughness={0.45} metalness={0.25} />
        </mesh>
      </group>

      {/* Master Suite Low-Slung Platform */}
      <group position={[-2.6, 0.12, -2.35]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[2.2, 0.38, 2.4]} />
          <meshStandardMaterial color="#42342a" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.46, 0.1]} castShadow>
          <boxGeometry args={[1.95, 0.16, 2.1]} />
          <meshStandardMaterial color={isNight ? "#c8c2b7" : "#f7f4ef"} roughness={0.9} />
        </mesh>
      </group>

      {/* Interactive Room Hotspots */}
      {hotspots.map((spot, idx) => {
        const isActive = spot.id === activeHotspotId;
        return (
          <group key={spot.id} position={spot.position}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -spot.position[1] + 0.14, 0]}>
              <ringGeometry args={[0.24, 0.34, 28]} />
              <meshBasicMaterial
                color={isActive ? "#F1592C" : "#D4A276"}
                transparent
                opacity={isActive ? 0.95 : 0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(spot);
              }}
            >
              <sphereGeometry args={[isActive ? 0.16 : 0.11, 20, 20]} />
              <meshStandardMaterial
                color={isActive ? "#F1592C" : "#D4A276"}
                emissive={isActive ? "#F1592C" : "#D4A276"}
                emissiveIntensity={isActive ? 0.9 : 0.45}
              />
            </mesh>
            <Html position={[0, 0.34, 0]} center distanceFactor={8} zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => onSelectHotspot(spot)}
                className={`pointer-events-auto whitespace-nowrap rounded-[2px] border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-all ${
                  isActive
                    ? "border-brand-orange bg-brand-orange-btn text-white shadow-[0_8px_22px_-6px_rgba(241,89,44,0.7)]"
                    : "border-white/25 bg-obsidian/85 text-white/90 hover:border-ember"
                }`}
              >
                <span className="tabular-nums mr-1.5 text-ember">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {spot.label}
              </button>
            </Html>
          </group>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={2.4}
        maxDistance={12.5}
        minPolarAngle={0.32}
        maxPolarAngle={1.48}
        onStart={() => {
          animRef.current.userInteracting = true;
          animRef.current.animating = false;
        }}
        onEnd={() => {
          animRef.current.userInteracting = false;
        }}
      />
    </>
  );
}

interface ApartmentWalkthroughSceneProps {
  hotspots: VirtualTourHotspot[];
  activeHotspotId: string;
  onSelectHotspot: (hotspot: VirtualTourHotspot) => void;
  lightingMode: WalkthroughLightingMode;
  cameraCommandVersion: number;
  active: boolean;
  onContextLost?: () => void;
}

export default function ApartmentWalkthroughScene({
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  lightingMode,
  cameraCommandVersion,
  active,
  onContextLost,
}: ApartmentWalkthroughSceneProps) {
  const [degraded, setDegraded] = useState(false);
  const capability = detectWebGLCapability();
  const maxDpr =
    capability.tier === "low" || degraded ? IMMERSIVE_QUALITY.dprLow : IMMERSIVE_QUALITY.dpr;

  return (
    <WebGLErrorBoundary fallback={null} onError={onContextLost}>
      <Canvas
        shadows={!degraded && capability.tier !== "low"}
        dpr={maxDpr as [number, number]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [3.2, 2.1, 3.6], fov: 48, near: 0.1, far: 50 }}
        gl={{ antialias: !degraded, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              onContextLost?.();
            },
            { passive: false }
          );
        }}
      >
        <PerformanceMonitor
          onDecline={() => setDegraded(true)}
          onIncline={() => setDegraded(false)}
        >
          <WalkthroughApartmentStage
            hotspots={hotspots}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={onSelectHotspot}
            lightingMode={lightingMode}
            cameraCommandVersion={cameraCommandVersion}
          />
        </PerformanceMonitor>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
