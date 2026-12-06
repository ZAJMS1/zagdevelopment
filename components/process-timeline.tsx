"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { Reveal } from "@/components/reveal";
import { Check } from "@/components/page-hero";
import { cn } from "@/lib/cn";
import type { ProcessStep } from "@/lib/content/types";

function Step({ step }: { step: ProcessStep }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { margin: "0px 0px -45% 0px" });
  return (
    <li ref={ref} className="relative grid gap-6 pb-20 pl-14 last:pb-0 sm:pl-24 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
      {/* node on the line */}
      <span
        aria-hidden
        className={cn(
          "absolute left-[11px] top-[6px] h-[18px] w-[18px] rounded-full border-[3px] transition-colors duration-500 sm:left-[27px]",
          reached ? "border-[var(--brand)] bg-[var(--surface)]" : "border-[var(--line)] bg-[var(--bg)]",
        )}
      />
      <Reveal>
        <p className="text-[15px] font-semibold text-[var(--fg-subtle)]">{step.duration}</p>
        <h2 className="display-md mt-3">{step.title}</h2>
        <p className="mt-4 max-w-[52ch] text-[16.5px] leading-relaxed text-[var(--fg-muted)]">{step.body}</p>
      </Reveal>
      {step.deliverables.length > 0 && (
        <Reveal delay={0.1}>
          <div className="lg:mt-9">
            <h3 className="text-[15px] font-semibold text-[var(--fg-muted)]">What you get</h3>
            <ul className="mt-4 space-y-3">
              {step.deliverables.map((d) => (
                <li key={d} className="flex gap-2.5 text-[15px]">
                  <Check />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      )}
    </li>
  );
}

/** Vertical timeline whose line fills in as the visitor scrolls through it. */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative">
      <span aria-hidden className="absolute bottom-0 left-[19px] top-2 w-[2px] bg-[var(--line)] sm:left-[35px]" />
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute bottom-0 left-[19px] top-2 w-[2px] origin-top bg-[var(--brand)] sm:left-[35px]"
      />
      {steps.map((step) => (
        <Step key={step.id} step={step} />
      ))}
    </ol>
  );
}
