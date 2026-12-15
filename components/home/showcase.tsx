"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCan3D, useNearViewport } from "@/components/three/use-webgl";
import { DeviceMockup } from "@/components/device-mockup";
import { Reveal } from "@/components/reveal";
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
  if (can3D === false) {
    return (
      <section id="showcase" data-tone="dark" className="relative py-28 sm:py-36">
        <div className="container-x">
          <h2 className="display-lg max-w-[18ch]">{title}</h2>
          <DeviceMockup
            className="mt-16"
            name="A sample website for a juice bar"
            desktop="/showcase/sunpeel-desktop.jpg"
            mobile="/showcase/sunpeel-phone.jpg"
          />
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

  return <AnimatedShowcase title={title} steps={steps} ready={can3D === true} />;
}

function AnimatedShowcase({ title, steps, ready }: ShowcaseProps & { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const near = useNearViewport(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(p < BREAKS[1] ? 0 : p < BREAKS[2] ? 1 : 2);
  });

  return (
    <section ref={ref} id="showcase" data-tone="dark" className="relative h-[250vh]">
      <div className="showcase-stage sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="container-x relative z-10 pt-20 sm:pt-24">
          <Reveal>
            <h2 className="display-md mx-auto max-w-[28ch] text-center text-[var(--fg)]">{title}</h2>
          </Reveal>
        </div>

        {/* The scene gets its own band between the heading and the steps, so
            the devices scale to the space left and never cover the copy. */}
        <div className="relative my-4 min-h-0 flex-1">
          {ready && <DeviceScene progress={scrollYProgress} active={near} />}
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
