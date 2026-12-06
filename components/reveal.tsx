"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Wrapper kept for layout. Sections no longer fade or slide in on scroll: the
 * content is simply there when you reach it.
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return <div className={className}>{children}</div>;
}

/**
 * Headline. With `immediate`, its words rise out of a mask one after another
 * when the page loads; otherwise it renders as plain text. Renders the full
 * sentence for screen readers and hides the animated copy.
 */
export function WordsReveal({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  stagger = 0.045,
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on load. Used only for the opening headline. */
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  // Only the page's opening headline animates, once, on load.
  if (!immediate) return <Tag className={cn(className)}>{text}</Tag>;

  return (
    <Tag className={cn(className)}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden initial={reduce ? false : "hidden"} animate="shown" className="block">
        {words.map((word, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
            <motion.span
              className="inline-block will-change-transform"
              variants={{
                // Far enough below its mask that no part of a letter shows
                // before it rises. No rotation, so corners can't poke out.
                hidden: { y: "125%" },
                shown: { y: "0%", transition: { duration: 0.9, ease: EASE, delay: delay + i * stagger } },
              }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
