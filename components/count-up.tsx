"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** A number that counts up from zero the first time it scrolls into view. */
export function CountUp({ value, prefix = "", className }: { value: number; prefix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [shown, setShown] = useState(0);
  const started = useRef(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    // Reduced motion jumps straight to the value. The first render always
    // shows 0 so it matches the server HTML.
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">
        {prefix}
        {value.toLocaleString("en-US")}
      </span>
      <span aria-hidden className="tabular-nums">
        {prefix}
        {shown.toLocaleString("en-US")}
      </span>
    </span>
  );
}
