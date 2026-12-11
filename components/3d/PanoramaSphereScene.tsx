"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { IMMERSIVE_QUALITY } from "@/lib/tokens";
import { detectWebGLCapability } from "@/components/3d/webglSupport";
import { WebGLErrorBoundary } from "@/components/3d/WebGLErrorBoundary";
import type { WalkthroughLightingMode } from "@/components/3d/ApartmentWalkthroughScene";

function createProceduralEquirectangularTexture(
  lightingMode: WalkthroughLightingMode,
  sceneIndex: number
): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const isNight = lightingMode === "night";

    // Sky -> Horizon -> Terrace Floor Equirectangular Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (isNight) {
      skyGrad.addColorStop(0.0, "#04050a");
      skyGrad.addColorStop(0.32, "#0d1322");
      skyGrad.addColorStop(0.49, "#2d1a16");
      skyGrad.addColorStop(0.54, "#151316");
      skyGrad.addColorStop(1.0, "#0a090b");
    } else {
      skyGrad.addColorStop(0.0, "#51708a");
      skyGrad.addColorStop(0.34, "#a69c92");
      skyGrad.addColorStop(0.49, "#e6c7a8");
      skyGrad.addColorStop(0.54, "#c7bfb2");
      skyGrad.addColorStop(1.0, "#6f675d");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Sun / Ember Sunset Glow on West Horizon
    const sunX = ((sceneIndex * 240 + 310) % width);
    const sunGrad = ctx.createRadialGradient(sunX, height * 0.45, 8, sunX, height * 0.45, 190);
    sunGrad.addColorStop(0, isNight ? "rgba(241, 89, 44, 0.38)" : "rgba(255, 240, 210, 0.65)");
    sunGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);

    // 360-degree seamless city skyline blocks along horizon (y = 250)
    const horizonY = Math.round(height * 0.5);
    for (let i = 0; i < 64; i++) {
      const bx = (i / 64) * width;
      const bw = width / 64 + 1;
      const bh = 12 + ((i * 17 + sceneIndex * 11) % 34);
      ctx.fillStyle = isNight ? "#0d0d12" : "#3a3836";
      ctx.fillRect(bx, horizonY - bh, bw, bh);

      // Subtle lit residential tower windows in night or dusk
      if (isNight && i % 3 === 0) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(212, 162, 118, 0.72)" : "rgba(241, 89, 44, 0.55)";
        for (let wy = 4; wy < bh - 4; wy += 7) {
          ctx.fillRect(bx + 4, horizonY - wy, 3, 2);
        }
      }
    }

    // Architectural Balcony Mullions & Stone Terrace Parapet (seamless around 360)
    ctx.fillStyle = isNight ? "rgba(18, 17, 20, 0.9)" : "rgba(44, 41, 37, 0.82)";
    ctx.fillRect(0, horizonY + 18, width, 16);

    // Repeating Bronze Pavilion Columns wrapped seamlessly
    for (let c = 0; c < 8; c++) {
      const cx = (c / 8) * width;
      ctx.fillStyle = isNight ? "#221a14" : "#3f3329";
      ctx.fillRect(cx, horizonY - 125, 10, 220);
      ctx.fillStyle = "rgba(212, 162, 118, 0.35)";
      ctx.fillRect(cx + 10, horizonY - 125, 2, 220);
    }

    // Timber Pergola Overhead Bands at top edge
    ctx.fillStyle = isNight ? "rgba(15, 12, 11, 0.85)" : "rgba(70, 52, 38, 0.78)";
    for (let p = 0; p < 16; p++) {
      ctx.fillRect((p / 16) * width, 18, 8, 95);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function PanoramaInterior({
  panoramaUrl,
  useExternalTexture,
  lightingMode,
  sceneIndex,
  gyroEnabled,
}: {
  panoramaUrl?: string;
  useExternalTexture: boolean;
  lightingMode: WalkthroughLightingMode;
  sceneIndex: number;
  gyroEnabled: boolean;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const gyroOffsetRef = useRef({ beta: 0, gamma: 0, alpha: 0, initialized: false });
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let createdTexture: THREE.Texture | null = null;

    if (useExternalTexture && panoramaUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(
        panoramaUrl,
        (loaded) => {
          if (!active) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          createdTexture = loaded;
          setTexture(loaded);
        },
        undefined,
        () => {
          if (!active) return;
          const fallback = createProceduralEquirectangularTexture(lightingMode, sceneIndex);
          createdTexture = fallback;
          setTexture(fallback);
        }
      );
    } else {
      const proc = createProceduralEquirectangularTexture(lightingMode, sceneIndex);
      createdTexture = proc;
      const frame = window.requestAnimationFrame(() => {
        if (active) setTexture(proc);
      });
      return () => {
        active = false;
        window.cancelAnimationFrame(frame);
        createdTexture?.dispose();
      };
    }

    return () => {
      active = false;
      createdTexture?.dispose();
    };
  }, [panoramaUrl, useExternalTexture, lightingMode, sceneIndex]);

  useEffect(() => {
    if (!gyroEnabled || typeof window === "undefined") {
      gyroOffsetRef.current.initialized = false;
      return;
    }

    const onOrientation = (e: DeviceOrientationEvent) => {
      const beta = e.beta ?? 0;
      const gamma = e.gamma ?? 0;
      const alpha = e.alpha ?? 0;
      if (!gyroOffsetRef.current.initialized) {
        gyroOffsetRef.current = { beta, gamma, alpha, initialized: true };
        return;
      }
      gyroOffsetRef.current.beta = beta;
      gyroOffsetRef.current.gamma = gamma;
      gyroOffsetRef.current.alpha = alpha;
    };

    window.addEventListener("deviceorientation", onOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", onOrientation, true);
    };
  }, [gyroEnabled]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (gyroEnabled && gyroOffsetRef.current.initialized) {
      const { alpha, beta } = gyroOffsetRef.current;
      const yaw = THREE.MathUtils.degToRad(alpha);
      const pitch = THREE.MathUtils.clamp(
        THREE.MathUtils.degToRad(beta - 65),
        -0.55,
        0.55
      );
      const radius = 0.08;
      state.camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * radius,
        Math.sin(pitch) * radius,
        Math.cos(yaw) * Math.cos(pitch) * radius
      );
      controls.update();
    } else if (!gyroEnabled) {
      // Gentle slow ambient drift around panorama
      controls.setAzimuthalAngle(controls.getAzimuthalAngle() + Math.min(0.05, delta) * 0.035);
      controls.update();
    }
  });

  const compassPoints: Array<{ label: string; pos: [number, number, number] }> = [
    { label: "WEST CORRIDOR · SBR", pos: [0, 0.25, -6.5] },
    { label: "NORTH GARDEN · THALTEJ", pos: [6.5, 0.25, 0] },
    { label: "SABARMATI HORIZON · EAST", pos: [0, 0.25, 6.5] },
    { label: "AMBLI CANOPY · SOUTH", pos: [-6.5, 0.25, 0] },
  ];

  return (
    <>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[12, 48, 32]} />
        {texture ? (
          <meshBasicMaterial map={texture} side={THREE.BackSide} />
        ) : (
          <meshBasicMaterial
            color={lightingMode === "night" ? "#0b0d14" : "#8d867d"}
            side={THREE.BackSide}
          />
        )}
      </mesh>

      {compassPoints.map((pt) => (
        <Html key={pt.label} position={pt.pos} center zIndexRange={[10, 0]}>
          <span className="pointer-events-none whitespace-nowrap rounded-full border border-white/25 bg-obsidian/70 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-ember backdrop-blur-sm">
            {pt.label}
          </span>
        </Html>
      ))}

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={-0.42}
        target={[0, 0, 0]}
      />
    </>
  );
}

interface PanoramaSphereSceneProps {
  panoramaUrl?: string;
  useExternalTexture: boolean;
  lightingMode: WalkthroughLightingMode;
  sceneIndex: number;
  gyroEnabled: boolean;
  active: boolean;
  onContextLost?: () => void;
}

export default function PanoramaSphereScene({
  panoramaUrl,
  useExternalTexture,
  lightingMode,
  sceneIndex,
  gyroEnabled,
  active,
  onContextLost,
}: PanoramaSphereSceneProps) {
  const [degraded, setDegraded] = useState(false);
  const capability = detectWebGLCapability();
  const maxDpr =
    capability.tier === "low" || degraded ? IMMERSIVE_QUALITY.dprLow : IMMERSIVE_QUALITY.dpr;

  return (
    <WebGLErrorBoundary fallback={null} onError={onContextLost}>
      <Canvas
        dpr={maxDpr as [number, number]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0, 0.1], fov: 68, near: 0.05, far: 30 }}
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
          <PanoramaInterior
            panoramaUrl={panoramaUrl}
            useExternalTexture={useExternalTexture}
            lightingMode={lightingMode}
            sceneIndex={sceneIndex}
            gyroEnabled={gyroEnabled}
          />
        </PerformanceMonitor>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
