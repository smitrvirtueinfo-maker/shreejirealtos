"use client";

import React, { Suspense, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, useGLTF, useProgress } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Maximize2, Minimize2, RotateCcw, Camera, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Unit3D {
  id: number;
  unit_number: string;
  configuration: string;
  carpet_area_sqft?: number | null;
  super_builtup_area_sqft: number;
  price: number;
  currency: string;
  facing?: string | null;
  availability_status: string;
}

export interface Floor3D {
  id: number;
  floor_number: number;
  label: string;
  total_area_sqft?: number | null;
  units: Unit3D[];
}

export interface Building3D {
  id: number;
  name: string;
  code: string;
  total_floors: number;
  status: string;
  floors: Floor3D[];
}

interface BuildingViewerProps {
  projectName: string;
  buildings: Building3D[];
  selectedBuildingId: number | null;
  selectedFloorId: number | null;
  selectedUnitId: number | null;
  glbUrl?: string | null;
  isDemoModel?: boolean;
  onSelectFloor: (floorId: number) => void;
  onSelectUnit: (unit: Unit3D, floor: Floor3D, building: Building3D) => void;
}

const CAMERA_PRESETS = [
  { id: "overview", label: "Overview", position: [14, 11, 16] as [number, number, number], target: [0, 3, 0] as [number, number, number] },
  { id: "courtyard", label: "Courtyard", position: [0, 6, 15] as [number, number, number], target: [0, 2.5, 0] as [number, number, number] },
  { id: "top", label: "Top Plan", position: [0, 20, 4] as [number, number, number], target: [0, 0, 0] as [number, number, number] },
  { id: "street", label: "Elevation", position: [-15, 4, 12] as [number, number, number], target: [0, 3, 0] as [number, number, number] },
];

function LoaderOverlay() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="border border-gold/40 bg-charcoal/90 px-4 py-3 text-center text-xs text-ivory">
        <div className="uppercase tracking-widest text-gold">Loading 3D Scene</div>
        <div className="mt-1 font-mono">{Math.round(progress)}%</div>
      </div>
    </Html>
  );
}

function DracoGltfModel({ url }: { url: string }) {
  // Uses Google's hosted Draco decoder when a real compressed GLB/GLTF is attached
  const gltf = useGLTF(url, "https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
  return <primitive object={gltf.scene} />;
}

function CameraRig({
  preset,
  controlsRef,
}: {
  preset: (typeof CAMERA_PRESETS)[number];
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...preset.position));
  const desiredTarget = useRef(new THREE.Vector3(...preset.target));
  const animating = useRef(false);

  useEffect(() => {
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    animating.current = true;
  }, [preset]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    camera.position.lerp(desiredPos.current, Math.min(1, delta * 4));
    controlsRef.current.target.lerp(desiredTarget.current, Math.min(1, delta * 4));
    controlsRef.current.update();
    if (camera.position.distanceTo(desiredPos.current) < 0.08) {
      animating.current = false;
    }
  });

  return null;
}

function DemoArchitecturalMassing({
  buildings,
  selectedBuildingId,
  selectedFloorId,
  selectedUnitId,
  onSelectFloor,
  onSelectUnit,
}: {
  buildings: Building3D[];
  selectedBuildingId: number | null;
  selectedFloorId: number | null;
  selectedUnitId: number | null;
  onSelectFloor: (floorId: number) => void;
  onSelectUnit: (unit: Unit3D, floor: Floor3D, building: Building3D) => void;
}) {
  const activeBuildings =
    selectedBuildingId !== null
      ? buildings.filter((b) => b.id === selectedBuildingId)
      : buildings;

  return (
    <group>
      {/* Plinth & Courtyard Ground */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[24, 0.5, 16]} />
        <meshStandardMaterial color="#232629" roughness={0.85} />
      </mesh>
      {/* Reflecting Water Court */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 4.5]} />
        <meshStandardMaterial color="#1f3a44" roughness={0.15} metalness={0.4} />
      </mesh>

      {activeBuildings.map((building, bIdx) => {
        const xOffset = activeBuildings.length > 1 ? (bIdx - (activeBuildings.length - 1) / 2) * 8 : 0;
        const floors = building.floors ?? [];

        return (
          <group key={building.id} position={[xOffset, 0, 0]}>
            {floors.map((floor, fIdx) => {
              const yPos = 0.8 + fIdx * 1.35;
              const isFloorSelected = selectedFloorId === floor.id;
              const units = floor.units ?? [];

              return (
                <group key={floor.id} position={[0, yPos, 0]}>
                  {/* Floor Slab */}
                  <mesh
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectFloor(floor.id);
                    }}
                  >
                    <boxGeometry args={[5.4, 0.22, 4.4]} />
                    <meshStandardMaterial
                      color={isFloorSelected ? "#F1592C" : "#EAEAEA"}
                      roughness={0.6}
                    />
                  </mesh>

                  {/* Interactive Units on Floor */}
                  {units.length > 0 ? (
                    units.map((unit, uIdx) => {
                      const isUnitSelected = selectedUnitId === unit.id;
                      const unitWidth = 4.6 / Math.max(units.length, 1);
                      const ux =
                        units.length > 1
                          ? (uIdx - (units.length - 1) / 2) * (unitWidth + 0.15)
                          : 0;

                      const unitColor = isUnitSelected
                        ? "#FFFFFF"
                        : unit.availability_status === "available"
                        ? "#F1592C"
                        : unit.availability_status === "reserved"
                        ? "#D97706"
                        : "#6B6862";

                      return (
                        <mesh
                          key={unit.id}
                          position={[ux, 0.62, 0]}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectFloor(floor.id);
                            onSelectUnit(unit, floor, building);
                          }}
                        >
                          <boxGeometry args={[Math.min(unitWidth, 3.8), 0.96, 3.6]} />
                          <meshStandardMaterial
                            color={unitColor}
                            transparent
                            opacity={isFloorSelected || isUnitSelected ? 0.95 : 0.72}
                            roughness={0.35}
                            metalness={0.15}
                          />
                        </mesh>
                      );
                    })
                  ) : (
                    <mesh
                      position={[0, 0.62, 0]}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectFloor(floor.id);
                      }}
                    >
                      <boxGeometry args={[4.6, 0.96, 3.6]} />
                      <meshStandardMaterial
                        color={isFloorSelected ? "#F1592C" : "#85827C"}
                        transparent
                        opacity={0.65}
                      />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

export function BuildingViewer({
  projectName,
  buildings,
  selectedBuildingId,
  selectedFloorId,
  selectedUnitId,
  glbUrl,
  isDemoModel = true,
  onSelectFloor,
  onSelectUnit,
}: BuildingViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [preset, setPreset] = useState(CAMERA_PRESETS[0]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hasExternalGlb = Boolean(glbUrl && /\.(glb|gltf)(\?|$)/i.test(glbUrl));

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden border border-gold/30 bg-[#121416]"
    >
      {/* Top HUD */}
      <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 p-4 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 border border-gold/30 bg-charcoal/85 px-3 py-1.5 text-[11px] text-ivory backdrop-blur-xs">
          <Info className="h-3.5 w-3.5 text-gold" />
          <span>
            {isDemoModel && !hasExternalGlb
              ? `${projectName} — Demonstration Architectural Massing Model`
              : projectName}
          </span>
        </div>

        <div className="pointer-events-auto flex flex-wrap gap-1.5">
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset({ ...p })}
              className={cn(
                "inline-flex items-center gap-1 border px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors",
                preset.id === p.id
                  ? "border-gold bg-gold text-charcoal"
                  : "border-ivory/20 bg-charcoal/80 text-ivory hover:border-gold"
              )}
            >
              <Camera className="h-3 w-3" />
              <span>{p.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPreset({ ...CAMERA_PRESETS[0] })}
            title="Reset camera"
            className="inline-flex items-center gap-1 border border-ivory/20 bg-charcoal/80 px-2.5 py-1.5 text-[10px] uppercase text-ivory hover:border-gold"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle fullscreen"
            className="inline-flex items-center border border-ivory/20 bg-charcoal/80 px-2.5 py-1.5 text-ivory hover:border-gold"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Three.js Canvas */}
      <div className="h-[460px] w-full sm:h-[560px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: CAMERA_PRESETS[0].position, fov: 42 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#121416"]} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[12, 18, 10]} intensity={1.2} castShadow />
          <directionalLight position={[-10, 8, -10]} intensity={0.4} color="#C6A46B" />

          <Suspense fallback={<LoaderOverlay />}>
            {hasExternalGlb && glbUrl ? (
              <DracoGltfModel url={glbUrl} />
            ) : (
              <DemoArchitecturalMassing
                buildings={buildings}
                selectedBuildingId={selectedBuildingId}
                selectedFloorId={selectedFloorId}
                selectedUnitId={selectedUnitId}
                onSelectFloor={onSelectFloor}
                onSelectUnit={onSelectUnit}
              />
            )}
          </Suspense>

          <CameraRig preset={preset} controlsRef={controlsRef} />
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.07}
            maxPolarAngle={Math.PI / 2.05}
            minDistance={6}
            maxDistance={32}
          />
        </Canvas>
      </div>

      {/* Bottom Legend & Controls Guide */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ivory/10 bg-charcoal-soft px-4 py-3 text-[11px] text-ivory/75">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-gold inline-block" /> Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-amber-600 inline-block" /> Reserved
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-stone inline-block" /> Sold / Other
          </span>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-ivory/60">
          Drag: Rotate &bull; Pinch/Scroll: Zoom &bull; Right-Drag: Pan &bull; Click Floor/Unit to Inspect
        </div>
      </div>
    </div>
  );
}
