"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION } from "@/lib/tokens";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const REDUCE_EFFECTS_STORAGE_KEY = "shreeji_reduce_effects";
const preferenceListeners = new Set<() => void>();

function subscribeReducePreference(callback: () => void) {
  preferenceListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === REDUCE_EFFECTS_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    preferenceListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getReducePreferenceSnapshot(): boolean {
  try {
    return window.localStorage.getItem(REDUCE_EFFECTS_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getReducePreferenceServerSnapshot(): boolean {
  return false;
}

interface ImmersiveContextValue {
  reduceEffects: boolean;
  prefersReducedMotion: boolean;
  effectsDisabled: boolean;
  setReduceEffects: (next: boolean) => void;
  toggleReduceEffects: () => void;
  preloaderDone: boolean;
  markPreloaderDone: () => void;
  lenisRef: React.RefObject<Lenis | null>;
  scrollVelocityRef: React.RefObject<number>;
  scrollProgressRef: React.RefObject<number>;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean }
  ) => void;
}

const DEFAULT_REF = { current: null };
const DEFAULT_NUM_REF = { current: 0 };

const ImmersiveContext = createContext<ImmersiveContextValue>({
  reduceEffects: false,
  prefersReducedMotion: false,
  effectsDisabled: false,
  setReduceEffects: () => {},
  toggleReduceEffects: () => {},
  preloaderDone: true,
  markPreloaderDone: () => {},
  lenisRef: DEFAULT_REF,
  scrollVelocityRef: DEFAULT_NUM_REF,
  scrollProgressRef: DEFAULT_NUM_REF,
  scrollTo: () => {},
});

export function ImmersiveProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const osReducedMotion = Boolean(useReducedMotion());
  const reduceEffects = useSyncExternalStore(
    subscribeReducePreference,
    getReducePreferenceSnapshot,
    getReducePreferenceServerSnapshot
  );

  const effectsDisabled = osReducedMotion || reduceEffects;
  const [preloaderDone, setPreloaderDone] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollVelocityRef = useRef(0);
  const scrollProgressRef = useRef(0);

  const setReduceEffects = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(REDUCE_EFFECTS_STORAGE_KEY, next ? "true" : "false");
    } catch {
      // Ignore storage failures in private browsing
    }
    preferenceListeners.forEach((listener) => listener());
  }, []);

  const toggleReduceEffects = useCallback(() => {
    setReduceEffects(!getReducePreferenceSnapshot());
  }, [setReduceEffects]);

  const markPreloaderDone = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  // Keep root HTML data attribute synchronized so CSS rules also honor Reduce Effects
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (effectsDisabled) {
      document.documentElement.dataset.reduceEffects = "true";
    } else {
      delete document.documentElement.dataset.reduceEffects;
    }
  }, [effectsDisabled]);

  // Lenis + GSAP ScrollTrigger synchronization
  useEffect(() => {
    if (typeof window === "undefined" || effectsDisabled) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      scrollVelocityRef.current = 0;
      return;
    }

    const lenis = new Lenis({
      lerp: MOTION.lenis.lerp,
      wheelMultiplier: MOTION.lenis.wheelMultiplier,
      touchMultiplier: MOTION.lenis.touchMultiplier,
      smoothWheel: true,
      anchors: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
      autoRaf: false,
      prevent: (node) =>
        Boolean(node.closest("dialog[open], [data-lenis-prevent]")),
    });

    lenisRef.current = lenis;

    const onLenisScroll = (inst: Lenis) => {
      scrollVelocityRef.current = inst.velocity;
      scrollProgressRef.current = inst.progress;
      ScrollTrigger.update();
    };

    lenis.on("scroll", onLenisScroll);

    const onGsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onGsapTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onGsapTick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      scrollVelocityRef.current = 0;
    };
  }, [effectsDisabled]);

  // Refresh ScrollTrigger & Lenis measurements when route changes
  useEffect(() => {
    scrollVelocityRef.current = 0;
    const rafId = window.requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; immediate?: boolean }
    ) => {
      const lenis = lenisRef.current;
      if (lenis && !effectsDisabled) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate ?? false,
        });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({
          top: target + (options?.offset ?? 0),
          behavior: "auto",
        });
      } else if (typeof target === "string") {
        const el = document.querySelector<HTMLElement>(target);
        el?.scrollIntoView({ behavior: "auto" });
      } else {
        target.scrollIntoView({ behavior: "auto" });
      }
    },
    [effectsDisabled]
  );

  return (
    <ImmersiveContext.Provider
      value={{
        reduceEffects,
        prefersReducedMotion: osReducedMotion,
        effectsDisabled,
        setReduceEffects,
        toggleReduceEffects,
        preloaderDone: effectsDisabled || preloaderDone,
        markPreloaderDone,
        lenisRef,
        scrollVelocityRef,
        scrollProgressRef,
        scrollTo,
      }}
    >
      {children}
    </ImmersiveContext.Provider>
  );
}

export function useImmersive() {
  return useContext(ImmersiveContext);
}
