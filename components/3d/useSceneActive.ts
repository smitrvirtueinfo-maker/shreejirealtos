"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Tracks whether a 3D scene container is currently visible in the viewport
 * and the browser tab is active, enabling immediate GPU pause when offscreen or hidden.
 */
export function useSceneActive(
  targetRef: RefObject<HTMLElement | null>,
  enabled = true
): boolean {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true
  );

  useEffect(() => {
    if (!enabled) return;

    const onVisibility = () => {
      setTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);

    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return () => {
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(el);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, [targetRef, enabled]);

  return enabled && inView && tabVisible;
}
