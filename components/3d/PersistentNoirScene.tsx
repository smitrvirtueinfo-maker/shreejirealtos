"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { IMMERSIVE_QUALITY } from "@/lib/tokens";
import { detectWebGLCapability } from "@/components/3d/webglSupport";

interface PersistentNoirSceneProps {
  scrollProgressRef: React.RefObject<number>;
  scrollVelocityRef: React.RefObject<number>;
  active: boolean;
}

const SLICE_COUNT = 7;

function ArchitecturalSculpture({
  scrollProgressRef,
  scrollVelocityRef,
}: {
  scrollProgressRef: React.RefObject<number>;
  scrollVelocityRef: React.RefObject<number>;
}) {
  const clusterRef = useRef<THREE.Group | null>(null);
  const ringOuterRef = useRef<THREE.Mesh | null>(null);
  const ringInnerRef = useRef<THREE.Mesh | null>(null);
  const slicesRef = useRef<THREE.InstancedMesh | null>(null);

  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.PointLight | null>(null);
  const wireMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const sliceMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const emberColor = useMemo(() => new THREE.Color("#f1592c"), []);
  const goldColor = useMemo(() => new THREE.Color("#d4a276"), []);
  const limestoneColor = useMemo(() => new THREE.Color("#8c5530"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  const smoothedP = useRef(0);
  const spinAngle = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const targetP = Math.min(1, Math.max(0, scrollProgressRef.current ?? 0));
    const vel = Math.max(-30, Math.min(30, scrollVelocityRef.current ?? 0));

    smoothedP.current += (targetP - smoothedP.current) * Math.min(1, dt * 5.5);
    const p = smoothedP.current;
    spinAngle.current += dt * (0.08 + Math.abs(vel) * 0.008);

    // Subtle morphing & positional choreography across sections
    if (clusterRef.current) {
      clusterRef.current.position.x = Math.sin(p * Math.PI * 2) * 1.45 + 1.8;
      clusterRef.current.position.y = Math.cos(p * Math.PI * 1.5) * 0.6;
      clusterRef.current.rotation.y = p * Math.PI * 1.35 + spinAngle.current * 0.35;
      clusterRef.current.rotation.x = 0.28 + Math.sin(p * Math.PI) * 0.25;
      const morphScale = 0.85 + Math.sin(p * Math.PI * 2) * 0.16;
      clusterRef.current.scale.setScalar(morphScale);
    }

    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = spinAngle.current * 0.6 + p * 2.4;
      ringOuterRef.current.rotation.x = Math.PI / 3 + p * 0.6;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.z = -spinAngle.current * 0.9 - p * 1.8;
      ringInnerRef.current.rotation.y = p * 1.5;
    }

    // Stepped architectural monolith slices morphing twist and spacing with scroll
    if (slicesRef.current) {
      for (let i = 0; i < SLICE_COUNT; i++) {
        const norm = i / (SLICE_COUNT - 1) - 0.5;
        const spread = 0.36 + Math.sin(p * Math.PI * 2) * 0.14;
        const twist = norm * (0.45 + p * 1.35);
        dummy.position.set(0, norm * spread * SLICE_COUNT, 0);
        dummy.rotation.set(0, twist, 0);
        const w = 1.85 - Math.abs(norm) * 0.85;
        dummy.scale.set(w, 0.08, w * (0.72 + Math.cos(p * Math.PI + i) * 0.12));
        dummy.updateMatrix();
        slicesRef.current.setMatrixAt(i, dummy.matrix);
      }
      slicesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Re-light smoothly between warm limestone & obsidian ember bands
    const lightWave = (Math.sin(p * Math.PI * 3) + 1) * 0.5;
    tempColor.lerpColors(limestoneColor, emberColor, lightWave);
    if (keyLightRef.current) {
      keyLightRef.current.color.lerpColors(goldColor, emberColor, lightWave);
      keyLightRef.current.position.set(
        Math.cos(p * Math.PI * 2) * 6,
        4 - p * 3,
        5
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.copy(tempColor);
      fillLightRef.current.intensity = 1.1 + lightWave * 1.2;
    }
    if (wireMatRef.current) {
      wireMatRef.current.color.lerpColors(goldColor, emberColor, lightWave);
      wireMatRef.current.opacity = 0.22 + lightWave * 0.12;
    }
    if (sliceMatRef.current) {
      sliceMatRef.current.emissive.copy(tempColor);
      sliceMatRef.current.emissiveIntensity = 0.08 + lightWave * 0.16;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.35} />
      <directionalLight ref={keyLightRef} position={[5, 4, 5]} intensity={1.4} color="#d4a276" />
      <pointLight ref={fillLightRef} position={[-3, -2, 3]} intensity={1.3} color="#f1592c" />

      <group ref={clusterRef} position={[1.8, 0, 0]}>
        <instancedMesh ref={slicesRef} args={[undefined, undefined, SLICE_COUNT]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            ref={sliceMatRef}
            color="#201d1a"
            roughness={0.45}
            metalness={0.62}
            transparent
            opacity={0.42}
          />
        </instancedMesh>

        <mesh ref={ringOuterRef}>
          <torusGeometry args={[2.35, 0.014, 12, 96]} />
          <meshBasicMaterial
            ref={wireMatRef}
            color="#d4a276"
            transparent
            opacity={0.28}
          />
        </mesh>

        <mesh ref={ringInnerRef}>
          <torusGeometry args={[1.65, 0.01, 10, 72]} />
          <meshBasicMaterial color="#f1592c" transparent opacity={0.22} />
        </mesh>
      </group>
    </group>
  );
}

export default function PersistentNoirScene({
  scrollProgressRef,
  scrollVelocityRef,
  active,
}: PersistentNoirSceneProps) {
  const cap = useMemo(() => detectWebGLCapability(), []);
  const [dpr, setDpr] = useState<[number, number]>(() =>
    cap.tier === "high" ? [1, 1.5] : [IMMERSIVE_QUALITY.dprLow[0], IMMERSIVE_QUALITY.dprLow[1]]
  );

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 6.8], fov: 42, near: 0.5, far: 30 }}
      gl={{
        antialias: cap.tier !== "low",
        alpha: true,
        powerPreference: "low-power",
      }}
      className="h-full w-full"
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1.15])} />
      <ArchitecturalSculpture
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
      />
    </Canvas>
  );
}
