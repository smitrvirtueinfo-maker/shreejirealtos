"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, PerformanceMonitor, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type {
  ProjectThreeDExperience,
  SpatialBuilding,
  SpatialUnit,
} from "@/types/real-estate";
import { IMMERSIVE_QUALITY } from "@/lib/tokens";
import { detectWebGLCapability } from "@/components/3d/webglSupport";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";

export type CameraPresetKey = "overview" | "courtyard" | "top" | "elevation";

interface ProjectSpatialExplorerProps {
  experience: ProjectThreeDExperience;
  selectedBuildingIndex: number;
  slicedFloor: number | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: SpatialUnit) => void;
  cameraPreset: CameraPresetKey;
  presetVersion: number;
  active: boolean;
  onContextLost?: () => void;
}

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [10.5, 6.8, 11.5], target: [0, 2.2, 0] },
  courtyard: { pos: [-7.5, 3.2, 8.2], target: [0, 1.4, 0] },
  top: { pos: [0.1, 14.5, 4.2], target: [0, 2.0, 0] },
  elevation: { pos: [0.0, 3.8, 12.6], target: [0, 2.4, 0] },
};

function statusHex(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("sold")) return "#4b5563";
  if (s.includes("reserved")) return "#d4a276";
  return "#22c55e";
}

function DracoModelOverlay({ url }: { url: string }) {
  const gltf = useGLTF(url, "/draco/");
  const cloned = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  return <primitive object={cloned} position={[0, 0, 0]} />;
}

function BuildingMassing({
  building,
  slicedFloor,
  selectedUnitId,
  onSelectUnit,
  cameraPreset,
  presetVersion,
  glAssetUrl,
}: {
  building: SpatialBuilding;
  slicedFloor: number | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: SpatialUnit) => void;
  cameraPreset: CameraPresetKey;
  presetVersion: number;
  glAssetUrl: string | null;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);

  const animCamRef = useRef({
    animating: false,
    targetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    targetLook: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  useEffect(() => {
    if (presetVersion === 0) return;
    const preset = CAMERA_PRESETS[cameraPreset];
    animCamRef.current.targetPos.set(...preset.pos);
    animCamRef.current.targetLook.set(...preset.target);
    animCamRef.current.animating = true;
  }, [cameraPreset, presetVersion]);

  useEffect(() => {
    if (slicedFloor === null) return;
    const floorIdx = building.floors.findIndex((f) => f.floorNumber === slicedFloor);
    const y = Math.max(0.8, (floorIdx >= 0 ? floorIdx : 0) * 0.72 + 0.5);
    animCamRef.current.targetPos.set(9.2, y + 4.4, 9.6);
    animCamRef.current.targetLook.set(0, y, 0);
    animCamRef.current.animating = true;
  }, [slicedFloor, building.floors]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const anim = animCamRef.current;
    const controls = controlsRef.current;
    if (anim.animating && controls) {
      const alpha = Math.min(1, dt * 4.5);
      state.camera.position.lerp(anim.targetPos, alpha);
      controls.target.lerp(anim.targetLook, alpha);
      controls.update();

      if (state.camera.position.distanceTo(anim.targetPos) < 0.06) {
        anim.animating = false;
      }
    }
  });

  const floors = building.floors;
  const floorHeight = 0.72;

  return (
    <>
      <color attach="background" args={["#08080a"]} />
      <fogExp2 attach="fog" args={["#08080a", 0.022]} />

      <ambientLight intensity={0.65} />
      <directionalLight position={[10, 14, 9]} intensity={1.9} color="#f5e9da" />
      <directionalLight position={[-9, 6, -8]} intensity={0.85} color="#d4a276" />
      <pointLight position={[0, 3, 6]} intensity={0.8} color="#f1592c" distance={18} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        maxPolarAngle={Math.PI * 0.48}
        minDistance={5.2}
        maxDistance={24}
        onStart={() => {
          animCamRef.current.animating = false;
        }}
      />

      {/* Ground Plane & Datum Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[16, 64]} />
        <meshStandardMaterial color="#0b0b0e" roughness={0.9} metalness={0.1} />
      </mesh>
      <gridHelper args={[22, 22, "#46281c", "#1b1b20"]} position={[0, 0, 0]} />

      {/* Plinth Base */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[6.4, 0.32, 5.0]} />
        <meshStandardMaterial color="#1a191c" roughness={0.65} metalness={0.2} />
      </mesh>

      {/* Optional Developer Draco GLB Overlay */}
      {glAssetUrl && (
        <WebGLErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <DracoModelOverlay url={glAssetUrl} />
          </Suspense>
        </WebGLErrorBoundary>
      )}

      {/* Interactive Floor Plates & Availability Unit Volumes */}
      <group position={[0, 0.36, 0]}>
        {floors.map((floor, fIdx) => {
          const isAboveSlice = slicedFloor !== null && floor.floorNumber > slicedFloor;
          const isSliceTarget = slicedFloor !== null && floor.floorNumber === slicedFloor;
          const baseY = fIdx * floorHeight + (isAboveSlice ? 1.85 : 0);

          const unitsCount = Math.max(1, floor.units.length);
          const cols = Math.min(2, unitsCount);
          const rows = Math.ceil(unitsCount / cols);

          return (
            <group key={floor.id} position={[0, baseY, 0]}>
              {/* Floor Slab */}
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[5.2, 0.1, 3.9]} />
                <meshStandardMaterial
                  color={isSliceTarget ? "#f5f2ed" : "#cbc2b4"}
                  roughness={0.55}
                  metalness={0.12}
                  transparent={isAboveSlice}
                  opacity={isAboveSlice ? 0.12 : 1}
                />
              </mesh>

              {/* Central Elevator / Circulation Core */}
              <mesh position={[0, 0.34, 0]}>
                <boxGeometry args={[0.95, 0.56, 0.85]} />
                <meshStandardMaterial
                  color="#16161a"
                  roughness={0.6}
                  metalness={0.25}
                  transparent={isAboveSlice}
                  opacity={isAboveSlice ? 0.1 : 0.92}
                />
              </mesh>

              {/* Individual Clickable Units */}
              {floor.units.map((unit, uIdx) => {
                const col = uIdx % cols;
                const row = Math.floor(uIdx / cols);
                const xPos =
                  cols === 1 ? 0 : (col - (cols - 1) / 2) * 2.55;
                const zPos =
                  rows === 1 ? 0 : (row - (rows - 1) / 2) * 1.95;

                const isSelected = selectedUnitId === unit.id;
                const isHovered = hoveredUnitId === unit.id;
                const unitColor = statusHex(unit.availabilityStatus);

                return (
                  <group key={unit.id} position={[xPos, 0.34, zPos]}>
                    <mesh
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectUnit(unit);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        setHoveredUnitId(unit.id);
                        document.body.style.cursor = "pointer";
                      }}
                      onPointerOut={() => {
                        setHoveredUnitId((prev) => (prev === unit.id ? null : prev));
                        document.body.style.cursor = "auto";
                      }}
                    >
                      <boxGeometry args={[1.95, 0.52, 1.38]} />
                      <meshStandardMaterial
                        color={unitColor}
                        emissive={isSelected ? "#f1592c" : unitColor}
                        emissiveIntensity={
                          isAboveSlice
                            ? 0.04
                            : isSelected
                            ? 0.72
                            : isHovered
                            ? 0.45
                            : 0.16
                        }
                        roughness={0.32}
                        metalness={0.2}
                        transparent={isAboveSlice}
                        opacity={isAboveSlice ? 0.08 : isSelected ? 0.98 : 0.86}
                      />
                    </mesh>

                    {/* Architectural Wireframe Rim on Active / Hovered / Sliced Units */}
                    {(isSelected || isHovered || isSliceTarget) && !isAboveSlice && (
                      <mesh>
                        <boxGeometry args={[1.99, 0.55, 1.42]} />
                        <meshBasicMaterial
                          color={isSelected ? "#f1592c" : "#ffffff"}
                          wireframe
                          transparent
                          opacity={isSelected ? 0.95 : 0.38}
                        />
                      </mesh>
                    )}

                    {/* Floating Label on Hover or Selection */}
                    {(isHovered || isSelected) && !isAboveSlice && (
                      <Html
                        position={[0, 0.52, 0]}
                        center
                        distanceFactor={12}
                        style={{ pointerEvents: "none" }}
                      >
                        <div className="whitespace-nowrap rounded-[2px] border border-brand-orange/70 bg-obsidian/92 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow-xl backdrop-blur-md">
                          <span className="text-brand-orange">{unit.unitNumber}</span>
                          <span className="mx-1.5 text-white/40">&bull;</span>
                          <span>{unit.availabilityStatus}</span>
                        </div>
                      </Html>
                    )}
                  </group>
                );
              })}
            </group>
          );
        })}
      </group>
    </>
  );
}

export default function ProjectSpatialExplorer({
  experience,
  selectedBuildingIndex,
  slicedFloor,
  selectedUnitId,
  onSelectUnit,
  cameraPreset,
  presetVersion,
  active,
  onContextLost,
}: ProjectSpatialExplorerProps) {
  const cap = useMemo(() => detectWebGLCapability(), []);
  const [dpr, setDpr] = useState<[number, number]>(() =>
    cap.tier === "high"
      ? [IMMERSIVE_QUALITY.dpr[0], IMMERSIVE_QUALITY.dpr[1]]
      : [1, 1.4]
  );

  const activeBuilding =
    experience.buildings[selectedBuildingIndex] ?? experience.buildings[0];

  const validGlbAsset = useMemo(() => {
    const match = experience.threeDAssets.find(
      (a) =>
        a.isActive &&
        !a.isDemoModel &&
        /\.(glb|gltf)(\?.*)?$/i.test(a.fileUrl)
    );
    return match ? match.fileUrl : null;
  }, [experience.threeDAssets]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  if (!activeBuilding) return null;

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: CAMERA_PRESETS.overview.pos, fov: 40, near: 0.2, far: 70 }}
      gl={{
        antialias: cap.tier !== "low",
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          false
        );
      }}
      className="h-full w-full"
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1.15])} />
      <BuildingMassing
        building={activeBuilding}
        slicedFloor={slicedFloor}
        selectedUnitId={selectedUnitId}
        onSelectUnit={onSelectUnit}
        cameraPreset={cameraPreset}
        presetVersion={presetVersion}
        glAssetUrl={validGlbAsset}
      />
    </Canvas>
  );
}
