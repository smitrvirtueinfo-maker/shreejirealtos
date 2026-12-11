"use client";

export interface WebGLCapability {
  supported: boolean;
  tier: "high" | "medium" | "low";
  reason?: string;
}

let cachedCapability: WebGLCapability | null = null;

/**
 * Safely probes WebGL availability and hardware tier on the client.
 * Returns a deterministic fallback capability without throwing if WebGL is disabled.
 */
export function detectWebGLCapability(): WebGLCapability {
  if (typeof window === "undefined") {
    return { supported: false, tier: "low", reason: "ssr" };
  }
  if (cachedCapability) return cachedCapability;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");

    if (!gl) {
      cachedCapability = {
        supported: false,
        tier: "low",
        reason: "no-webgl-context",
      };
      return cachedCapability;
    }

    const cores = navigator.hardwareConcurrency ?? 4;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

    let tier: WebGLCapability["tier"] = "high";
    if (deviceMem <= 2 || cores <= 2) {
      tier = "low";
    } else if (isCoarse || cores <= 4 || deviceMem <= 4) {
      tier = "medium";
    }

    cachedCapability = { supported: true, tier };
    return cachedCapability;
  } catch {
    cachedCapability = {
      supported: false,
      tier: "low",
      reason: "webgl-probe-error",
    };
    return cachedCapability;
  }
}
