"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { IMMERSIVE_QUALITY } from "@/lib/tokens";
import { detectWebGLCapability } from "@/components/3d/webglSupport";

interface HeroArchitecturalSceneProps {
  scrollProgressRef: React.RefObject<number>;
  active: boolean;
  onReady?: () => void;
  onContextLost?: () => void;
}

const FLOOR_COUNT = 16;
const FIN_COUNT = 32;
const JAALI_COUNT = 22;
const WINDOW_BAYS_PER_FLOOR = 6;
const TOTAL_WINDOWS = FLOOR_COUNT * WINDOW_BAYS_PER_FLOOR;

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface FloorSpec {
  y: number;
  width: number;
  depth: number;
  offsetX: number;
  offsetZ: number;
  startP: number;
  endP: number;
}

function ArchitecturalMassing({
  scrollProgressRef,
  onFirstFrame,
}: {
  scrollProgressRef: React.RefObject<number>;
  onFirstFrame?: () => void;
}) {
  const notifiedRef = useRef(false);

  const rootGroupRef = useRef<THREE.Group | null>(null);
  const bgColorRef = useRef<THREE.Color | null>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);
  const courtyardGroupRef = useRef<THREE.Group | null>(null);
  const datumRingRef = useRef<THREE.Mesh | null>(null);
  const poolRef = useRef<THREE.Mesh | null>(null);

  const slabsRef = useRef<THREE.InstancedMesh | null>(null);
  const finsRef = useRef<THREE.InstancedMesh | null>(null);
  const jaaliRef = useRef<THREE.InstancedMesh | null>(null);
  const windowsRef = useRef<THREE.InstancedMesh | null>(null);

  const slabMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const windowMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const villaGlowMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const poolMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const courtyardLightRef = useRef<THREE.PointLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);

  const smoothedProgress = useRef(0);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerSmooth = useRef({ x: 0, y: 0 });

  // Pre-allocated math objects (zero GC churn inside useFrame)
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorDayBg = useMemo(() => new THREE.Color("#111318"), []);
  const colorDuskBg = useMemo(() => new THREE.Color("#18100d"), []);
  const colorNightBg = useMemo(() => new THREE.Color("#050505"), []);
  const currentBg = useMemo(() => new THREE.Color("#111318"), []);

  const colorSunDay = useMemo(() => new THREE.Color("#f5e8d7"), []);
  const colorSunDusk = useMemo(() => new THREE.Color("#f1592c"), []);
  const colorSunNight = useMemo(() => new THREE.Color("#6e85a8"), []);
  const currentSun = useMemo(() => new THREE.Color(), []);

  const colorWinOff = useMemo(() => new THREE.Color("#1a1e26"), []);
  const colorWinWarm = useMemo(() => new THREE.Color("#f4a460"), []);
  const colorWinEmber = useMemo(() => new THREE.Color("#f1592c"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const floorSpecs = useMemo<FloorSpec[]>(() => {
    const list: FloorSpec[] = [];
    for (let i = 0; i < FLOOR_COUNT; i++) {
      // Stepped sky-terrace setbacks on higher levels
      const isCrown = i >= 12;
      const isMid = i >= 6 && i < 12;
      const width = isCrown ? 2.45 : isMid ? 3.05 : 3.45;
      const depth = isCrown ? 2.3 : isMid ? 2.75 : 3.1;
      const offsetX = isCrown ? 0.3 : isMid ? 0.14 : 0;
      const offsetZ = isCrown ? -0.18 : 0;
      const startP = 0.08 + (i / FLOOR_COUNT) * 0.56;
      list.push({
        y: 0.42 + i * 0.34,
        width,
        depth,
        offsetX,
        offsetZ,
        startP,
        endP: startP + 0.18,
      });
    }
    return list;
  }, []);

  const windowSeedOffsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < TOTAL_WINDOWS; i++) {
      // Deterministic pseudo-random threshold per apartment bay
      const hash = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      arr.push(hash - Math.floor(hash));
    }
    return arr;
  }, []);

  useEffect(() => {
    const mesh = windowsRef.current;
    if (!mesh) return;
    for (let i = 0; i < TOTAL_WINDOWS; i++) {
      mesh.setColorAt(i, colorWinOff);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [colorWinOff]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerTarget.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    if (!notifiedRef.current) {
      notifiedRef.current = true;
      onFirstFrame?.();
    }

    const dt = Math.min(0.05, delta);
    const targetP = clamp01(scrollProgressRef.current ?? 0);
    smoothedProgress.current += (targetP - smoothedProgress.current) * Math.min(1, dt * 6.5);
    const p = smoothedProgress.current;

    pointerSmooth.current.x += (pointerTarget.current.x - pointerSmooth.current.x) * Math.min(1, dt * 3.5);
    pointerSmooth.current.y += (pointerTarget.current.y - pointerSmooth.current.y) * Math.min(1, dt * 3.5);

    // 1. Day -> Golden Sunset -> Architectural Noir Night atmosphere
    if (p < 0.48) {
      const t = smoothstep(0, 0.48, p);
      currentBg.lerpColors(colorDayBg, colorDuskBg, t);
      currentSun.lerpColors(colorSunDay, colorSunDusk, t);
    } else {
      const t = smoothstep(0.48, 1.0, p);
      currentBg.lerpColors(colorDuskBg, colorNightBg, t);
      currentSun.lerpColors(colorSunDusk, colorSunNight, t);
    }
    if (bgColorRef.current) {
      bgColorRef.current.copy(currentBg);
    }
    if (fogRef.current) {
      fogRef.current.color.copy(currentBg);
      fogRef.current.density = 0.032 + p * 0.016;
    }

    if (keyLightRef.current) {
      keyLightRef.current.color.copy(currentSun);
      keyLightRef.current.intensity = p < 0.5 ? 2.4 - p * 0.6 : 2.1 - (p - 0.5) * 1.6;
      const sunAngle = -0.35 + p * 1.4;
      keyLightRef.current.position.set(
        Math.cos(sunAngle) * 10,
        7.5 - p * 4.2,
        Math.sin(sunAngle) * 9
      );
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 0.7 + p * 1.3;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = 0.75 - p * 0.4;
    }

    const duskFactor = smoothstep(0.32, 0.88, p);
    if (courtyardLightRef.current) {
      courtyardLightRef.current.intensity = 0.6 + duskFactor * 4.2;
    }

    // 2. Orbit camera gently around the architectural courtyard, keeping bottom-left legible
    const baseAzimuth = 0.58 + p * 0.68 + pointerSmooth.current.x * 0.08;
    const radius = 10.6 - p * 1.3;
    const camY = 3.9 + p * 1.6 - pointerSmooth.current.y * 0.35;
    state.camera.position.set(
      Math.sin(baseAzimuth) * radius + 0.4,
      camY,
      Math.cos(baseAzimuth) * radius
    );
    state.camera.lookAt(-0.4, 1.85 + p * 0.65, 0.1);

    // 3. Rotate architectural datum ring & root subtle breathing
    if (datumRingRef.current) {
      datumRingRef.current.rotation.z = state.clock.elapsedTime * 0.05 + p * 1.2;
    }

    // 4. Courtyard Villa Pavilion assembly
    if (courtyardGroupRef.current) {
      const villaBuild = smoothstep(0.0, 0.32, p + 0.12);
      courtyardGroupRef.current.position.y = THREE.MathUtils.lerp(-0.45, 0, villaBuild);
      courtyardGroupRef.current.scale.set(1, Math.max(0.08, villaBuild), 1);
    }

    if (villaGlowMatRef.current) {
      villaGlowMatRef.current.emissiveIntensity = 0.35 + duskFactor * 2.1;
    }

    if (poolMatRef.current) {
      poolMatRef.current.emissiveIntensity = 0.08 + duskFactor * 0.42;
    }

    // 5. Sky Residence Tower slabs assembling sequentially on scroll
    if (slabsRef.current) {
      for (let i = 0; i < FLOOR_COUNT; i++) {
        const spec = floorSpecs[i];
        const buildT = smoothstep(spec.startP, spec.endP, p + 0.16);
        const dropY = (1 - buildT) * 1.2;
        dummy.position.set(1.25 + spec.offsetX, spec.y + dropY, -0.5 + spec.offsetZ);
        dummy.rotation.set(0, (1 - buildT) * 0.06, 0);
        dummy.scale.set(
          spec.width * (0.4 + 0.6 * buildT),
          0.16 * Math.max(0.05, buildT),
          spec.depth * (0.4 + 0.6 * buildT)
        );
        dummy.updateMatrix();
        slabsRef.current.setMatrixAt(i, dummy.matrix);
      }
      slabsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. Vertical Architectural Fins
    if (finsRef.current) {
      const finRise = smoothstep(0.18, 0.78, p + 0.16);
      for (let i = 0; i < FIN_COUNT; i++) {
        const side = i < FIN_COUNT / 2 ? -1 : 1;
        const idxOnSide = i % (FIN_COUNT / 2);
        const spacing = (idxOnSide / (FIN_COUNT / 2 - 1) - 0.5) * 3.1;
        const height = 5.4 * finRise;
        dummy.position.set(
          1.25 + spacing,
          0.35 + height * 0.5,
          -0.5 + side * 1.56
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.045, Math.max(0.02, height), 0.14);
        dummy.updateMatrix();
        finsRef.current.setMatrixAt(i, dummy.matrix);
      }
      finsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 7. Courtyard Carved Stone Jaali Louvers
    if (jaaliRef.current) {
      const jaaliBuild = smoothstep(0.05, 0.42, p + 0.18);
      for (let i = 0; i < JAALI_COUNT; i++) {
        const t = i / (JAALI_COUNT - 1) - 0.5;
        dummy.position.set(-2.35 + t * 2.6, 0.72 * jaaliBuild + 0.25, 1.58);
        dummy.rotation.set(0, (i % 2 === 0 ? 1 : -1) * 0.22, 0);
        dummy.scale.set(0.05, Math.max(0.05, 1.15 * jaaliBuild), 0.12);
        dummy.updateMatrix();
        jaaliRef.current.setMatrixAt(i, dummy.matrix);
      }
      jaaliRef.current.instanceMatrix.needsUpdate = true;
    }

    // 8. Interior Residence Windows building + lighting up at dusk
    if (windowsRef.current) {
      let idx = 0;
      for (let f = 0; f < FLOOR_COUNT; f++) {
        const spec = floorSpecs[f];
        const buildT = smoothstep(spec.startP, spec.endP, p + 0.16);
        for (let b = 0; b < WINDOW_BAYS_PER_FLOOR; b++) {
          const seed = windowSeedOffsets[idx];
          const isFront = b < 3;
          const localIdx = b % 3;
          const xSpan = (localIdx - 1) * (spec.width * 0.29);

          const posX = isFront
            ? 1.25 + spec.offsetX + xSpan
            : 1.25 + spec.offsetX - spec.width * 0.48;
          const posZ = isFront
            ? -0.5 + spec.offsetZ + spec.depth * 0.48
            : -0.5 + spec.offsetZ + xSpan * 0.85;

          dummy.position.set(
            posX,
            spec.y - 0.16 + (1 - buildT) * 1.2,
            posZ
          );
          dummy.rotation.set(0, isFront ? 0 : Math.PI / 2, 0);
          dummy.scale.set(
            (spec.width * 0.24) * buildT,
            0.22 * buildT,
            0.05
          );
          dummy.updateMatrix();
          windowsRef.current.setMatrixAt(idx, dummy.matrix);

          // Progressive twilight illumination per residence bay
          const winLit = smoothstep(0.28 + seed * 0.42, 0.55 + seed * 0.42, p);
          tempColor.lerpColors(
            colorWinOff,
            seed > 0.72 ? colorWinEmber : colorWinWarm,
            winLit
          );
          windowsRef.current.setColorAt(idx, tempColor);
          idx++;
        }
      }
      windowsRef.current.instanceMatrix.needsUpdate = true;
      if (windowsRef.current.instanceColor) {
        windowsRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (windowMatRef.current) {
      windowMatRef.current.emissiveIntensity = 0.2 + duskFactor * 1.85;
    }
  });

  return (
    <group ref={rootGroupRef}>
      <color ref={bgColorRef} attach="background" args={["#111318"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#111318", 0.034]} />

      <hemisphereLight
        ref={hemiLightRef}
        color="#d9d2c5"
        groundColor="#141110"
        intensity={0.75}
      />
      <directionalLight
        ref={keyLightRef}
        position={[9, 7, 7]}
        intensity={2.2}
        color="#f5e8d7"
      />
      <directionalLight
        ref={rimLightRef}
        position={[-8, 5, -7]}
        intensity={0.9}
        color="#d4a276"
      />
      <pointLight
        ref={courtyardLightRef}
        position={[-1.4, 1.3, 0.7]}
        intensity={1.5}
        distance={8}
        color="#f1592c"
      />

      {/* Architectural Ground Plane & Blueprint Datum */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#0b0b0e" roughness={0.92} metalness={0.08} />
      </mesh>

      <gridHelper args={[26, 26, "#3a251c", "#1b1b20"]} position={[0, 0.0, 0]} />

      <mesh
        ref={datumRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.1, 0.01, 0]}
      >
        <ringGeometry args={[5.15, 5.2, 96]} />
        <meshBasicMaterial color="#d4a276" transparent opacity={0.38} />
      </mesh>

      {/* Stepped Travertine & Obsidian Plinth */}
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[8.4, 0.22, 6.2]} />
        <meshStandardMaterial color="#1a191c" roughness={0.72} metalness={0.18} />
      </mesh>
      <mesh position={[0.15, 0.24, -0.1]}>
        <boxGeometry args={[7.4, 0.12, 5.2]} />
        <meshStandardMaterial color="#2b2723" roughness={0.62} metalness={0.15} />
      </mesh>

      {/* Courtyard Reflecting Water Basin */}
      <mesh ref={poolRef} position={[-1.55, 0.31, -0.15]}>
        <boxGeometry args={[2.9, 0.03, 2.3]} />
        <meshStandardMaterial
          ref={poolMatRef}
          color="#0a1016"
          roughness={0.08}
          metalness={0.85}
          emissive="#f1592c"
          emissiveIntensity={0.12}
        />
      </mesh>

      {/* Courtyard Villa Pavilion */}
      <group ref={courtyardGroupRef}>
        {/* Travertine Ground Volume */}
        <mesh position={[-2.35, 0.72, 0.85]}>
          <boxGeometry args={[2.8, 0.9, 1.55]} />
          <meshStandardMaterial color="#d9d1c5" roughness={0.68} metalness={0.06} />
        </mesh>
        {/* Cantilevered Deep Veranda Slab */}
        <mesh position={[-2.15, 1.24, 0.95]}>
          <boxGeometry args={[3.45, 0.14, 2.05]} />
          <meshStandardMaterial color="#ebe4d8" roughness={0.55} metalness={0.1} />
        </mesh>
        {/* Upper Villa Suite Volume */}
        <mesh position={[-2.75, 1.65, 0.55]}>
          <boxGeometry args={[1.95, 0.7, 1.35]} />
          <meshStandardMaterial color="#c8beb0" roughness={0.64} metalness={0.08} />
        </mesh>
        {/* Upper Timber/Bronze Canopy */}
        <mesh position={[-2.65, 2.06, 0.58]}>
          <boxGeometry args={[2.35, 0.1, 1.65]} />
          <meshStandardMaterial color="#8f5a38" roughness={0.48} metalness={0.42} />
        </mesh>
        {/* Glowing Courtyard Living Glass */}
        <mesh position={[-2.1, 0.75, 1.45]}>
          <boxGeometry args={[2.2, 0.72, 0.08]} />
          <meshStandardMaterial
            ref={villaGlowMatRef}
            color="#f5b882"
            emissive="#f1592c"
            emissiveIntensity={0.5}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Carved Stone Jaali Screen */}
      <instancedMesh ref={jaaliRef} args={[undefined, undefined, JAALI_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#d4a276" roughness={0.5} metalness={0.35} />
      </instancedMesh>

      {/* Sky Residence Tower Floor Slabs */}
      <instancedMesh ref={slabsRef} args={[undefined, undefined, FLOOR_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={slabMatRef}
          color="#dfd7ca"
          roughness={0.58}
          metalness={0.12}
        />
      </instancedMesh>

      {/* Tower Core Spine */}
      <mesh position={[1.28, 2.95, -0.52]}>
        <boxGeometry args={[1.75, 5.4, 1.65]} />
        <meshStandardMaterial color="#141418" roughness={0.7} metalness={0.25} />
      </mesh>

      {/* Vertical Bronze Architectural Fins */}
      <instancedMesh ref={finsRef} args={[undefined, undefined, FIN_COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#d4a276" roughness={0.35} metalness={0.75} />
      </instancedMesh>

      {/* Emissive Residence Windows */}
      <instancedMesh ref={windowsRef} args={[undefined, undefined, TOTAL_WINDOWS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={windowMatRef}
          color="#ffffff"
          emissive="#f4a460"
          emissiveIntensity={0.8}
          roughness={0.18}
          metalness={0.2}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

export default function HeroArchitecturalScene({
  scrollProgressRef,
  active,
  onReady,
  onContextLost,
}: HeroArchitecturalSceneProps) {
  const cap = useMemo(() => detectWebGLCapability(), []);
  const [dpr, setDpr] = useState<[number, number]>(() =>
    cap.tier === "low"
      ? [IMMERSIVE_QUALITY.dprLow[0], IMMERSIVE_QUALITY.dprLow[1]]
      : cap.tier === "medium"
      ? [1, 1.5]
      : [IMMERSIVE_QUALITY.dpr[0], IMMERSIVE_QUALITY.dpr[1]]
  );

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [7.2, 4.1, 8.6], fov: 38, near: 0.2, far: 80 }}
      gl={{
        antialias: cap.tier !== "low",
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost?.();
        };
        gl.domElement.addEventListener("webglcontextlost", handleLost, false);
      }}
      className="h-full w-full"
    >
      <PerformanceMonitor
        onDecline={() => setDpr([1, 1.2])}
        onIncline={() =>
          setDpr(
            cap.tier === "high"
              ? [IMMERSIVE_QUALITY.dpr[0], IMMERSIVE_QUALITY.dpr[1]]
              : [1, 1.5]
          )
        }
      />
      <ArchitecturalMassing
        scrollProgressRef={scrollProgressRef}
        onFirstFrame={onReady}
      />
    </Canvas>
  );
}
