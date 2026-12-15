"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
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

const noop = () => () => {};

/**
 * Whether to render 3D: false under reduced motion or without WebGL, so those
 * visitors get the static version instead of a blank box. Null on the server.
 */
export function useCan3D(): boolean | null {
  const reduce = usePrefersReducedMotion();
  return useSyncExternalStore(noop, () => !reduce && detect(), () => null);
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
