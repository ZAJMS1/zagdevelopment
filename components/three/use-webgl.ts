"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { useMediaQuery } from "@/components/use-media-query";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";

let cached: boolean | undefined;

function detect(): boolean {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement("canvas");
    cached = Boolean(canvas.getContext("webgl2"));
  } catch {
    cached = false;
  }
  return cached;
}

// Check the input and viewport before probing WebGL. Phones in landscape
// can be as wide as a desktop layout, but still use a coarse pointer.
const desktop = "(min-width: 56rem) and (pointer: fine)";

const noop = () => () => {};

/** Only probe WebGL on desktops that will actually use it. */
export function useCan3D(): boolean | null {
  const reduce = usePrefersReducedMotion();
  const eligible = useMediaQuery(desktop);
  return useSyncExternalStore(noop, () => eligible && !reduce && detect(), () => null);
}

/** True while the element is on (or near) the screen, used to pause rendering. */
export function useNearViewport(ref: RefObject<Element | null>, margin = "200px"): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return visible;
}
