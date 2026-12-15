"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { useMediaQuery } from "@/components/use-media-query";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";

let active: Lenis | null = null;

/** Scroll the page to a y position, gliding with Lenis when it is running. */
export function scrollToY(top: number) {
  if (active) active.scrollTo(top, { duration: 1.1 });
  else window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Inertial smooth scrolling, skipped for reduced motion and the editor. */
export function SmoothScroll() {
  const pathname = usePathname();
  const reduce = usePrefersReducedMotion();
  const touch = useMediaQuery("(pointer: coarse)");
  const disabled = touch !== false || reduce || pathname.startsWith("/configuration");
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (disabled) return;
    const instance = new Lenis({
      // A lighter glide than the default so the page follows the wheel closely.
      lerp: 0.14,
      anchors: { offset: -64 },
    });
    lenis.current = instance;
    active = instance;
    let frame = requestAnimationFrame(function raf(time) {
      instance.raf(time);
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(frame);
      instance.destroy();
      lenis.current = null;
      active = null;
    };
  }, [disabled]);

  // On a new page, start at the top, or at the #section the link pointed to.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash) : null;
      const top = target ? target.getBoundingClientRect().top + window.scrollY - 88 : 0;
      if (lenis.current) lenis.current.scrollTo(top, { immediate: true });
      else window.scrollTo(0, top);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
