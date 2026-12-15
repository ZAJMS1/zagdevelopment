"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCan3D, useNearViewport } from "@/components/three/use-webgl";
import { DeviceMockup } from "@/components/device-mockup";
import { useMediaQuery } from "@/components/use-media-query";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import { cn } from "@/lib/cn";
import type { TextItem } from "@/lib/content/types";

const DeviceScene = dynamic(() => import("@/components/three/device-scene"), { ssr: false });

const BREAKS = [0, 0.36, 0.72, 1];

function PhaseProgress({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const scaleX = useTransform(progress, [BREAKS[index], BREAKS[index + 1]], [0, 1]);
  return (
    <div aria-hidden className="mb-4 h-0.5 bg-[var(--line)]">
      <motion.div className="h-full origin-left bg-[var(--brand)]" style={{ scaleX }} />
    </div>
  );
}

/**
 * A pinned scene: as the visitor scrolls, a laptop opens on a wireframe, a
 * phone swings in beside it, then the laptop switches to the finished design.
 * The copy below follows along, one step per phase.
 */
type ShowcaseProps = { title: string; steps: TextItem[] };

export function Showcase({ title, steps }: ShowcaseProps) {
  const can3D = useCan3D();
  const reduce = usePrefersReducedMotion();
  const short = useMediaQuery("(max-height: 32rem)");
  if (reduce || short) {
    return (
      <section id="showcase" data-tone="dark" className="relative py-28 sm:py-36">
        <div className="container-x">
          <h2 className="display-lg max-w-[18ch]">{title}</h2>
          <div className="mt-16">
            <DeviceMockup />
          </div>
          <ol className="mt-24 grid gap-10 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.id}>
                <h3 className="title">{s.title}</h3>
                <p className="mt-2 text-[var(--fg-muted)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return <AnimatedShowcase title={title} steps={steps} can3D={can3D} />;
}

function AnimatedShowcase({ title, steps, can3D }: ShowcaseProps & { can3D: boolean | null }) {
  const ref = useRef<HTMLElement>(null);
  const near = useNearViewport(ref);
  const loadScene = useInView(ref, { once: true, margin: "600px 0px" });
  // The sticky stage occupies 100 of the track's 250 small viewport units.
  // Measuring both against the track keeps Safari toolbar changes out of the timeline.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "60% start"] });
  const { scrollYProgress: exit } = useScroll({ target: ref, offset: ["60% start", "62% start"] });
  const headingOpacity = useTransform(exit, [0, 1], [1, 0]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(p < BREAKS[1] ? 0 : p < BREAKS[2] ? 1 : 2);
  });

  return (
    <section ref={ref} id="showcase" data-tone="dark" className="relative h-[250svh]">
      <div className="showcase-stage sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <motion.div className="container-x relative pt-24" style={{ opacity: headingOpacity }}>
          <h2 className="display-md mx-auto max-w-[28ch] text-center text-[var(--fg)]">{title}</h2>
        </motion.div>

        <div className="relative my-4 flex min-h-0 flex-1 items-center justify-center [container-type:size]">
          {can3D === false && <DeviceMockup progress={scrollYProgress} />}
          {can3D && loadScene && <DeviceScene progress={scrollYProgress} active={near} />}
        </div>

        {/* Steps */}
        <div className="container-x relative z-10 pb-8 sm:pb-12">
          <ol className="grid gap-3 md:max-w-none md:grid-cols-3 md:gap-8">
            {steps.slice(0, 3).map((s, i) => (
              <li
                key={s.id}
                className={cn(i === active ? undefined : "hidden md:block")}
              >
                <PhaseProgress progress={scrollYProgress} index={i} />
                <h3 className={cn("title transition-colors", i === active && "text-[var(--brand)]")}>{s.title}</h3>
                <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed text-[var(--fg-muted)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
