import type { ReactNode } from "react";
import { LightTrails } from "@/components/light-trails";
import { WordsReveal } from "@/components/reveal";

/** Dark opening section used by every inner page. */
export function PageHero({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section data-tone="dark" className="relative overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div className="inner-light"><LightTrails /></div>
      <div className="container-x relative">
        <WordsReveal as="h1" immediate delay={0.1} text={title} className="display-lg max-w-[22ch] text-[var(--fg)]" />
        {intro && (
          <p className="lede mt-8 max-w-[56ch]">{intro}</p>
        )}
        {children}
      </div>
    </section>
  );
}

/** Small check mark used in feature lists. */
export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={`mt-[3px] h-4 w-4 shrink-0 text-[var(--brand)] ${className}`}>
      <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
