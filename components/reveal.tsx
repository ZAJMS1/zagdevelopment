"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";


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
  const words = text.split(/\s+/).filter(Boolean);
  // Only the page's opening headline animates, once, on load.
  if (!immediate) return <Tag className={cn(className)}>{text}</Tag>;

  return (
    <Tag className={cn(className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="block">
        {words.map((word, i) => (
          <span key={i} className="inline-block max-w-full overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
            <span className="word-rise" style={{ animationDelay: `${delay + i * stagger}s` }}>
              {word}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
