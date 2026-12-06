"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useCan3D, useNearViewport } from "@/components/three/use-webgl";
import { DeviceMockup } from "@/components/device-mockup";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/cn";
import type { TextItem } from "@/lib/content/types";

const DeviceScene = dynamic(() => import("@/components/three/device-scene"), { ssr: false });

const BREAKS = [0.36, 0.72];

/**
 * A pinned scene: as the visitor scrolls, a laptop opens on a wireframe, a
 * phone swings in beside it, then the laptop switches to the finished design.
 * The copy on the left follows along, one step per phase.
 */
export function Showcase({ title, steps }: { title: string; steps: TextItem[] }) {
  const ref = useRef<HTMLElement>(null);
  const can3D = useCan3D();
  const near = useNearViewport(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(p < BREAKS[0] ? 0 : p < BREAKS[1] ? 1 : 2);
  });

  if (can3D === false) {
    return (
      <section data-tone="dark" className="relative py-28 sm:py-36">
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

  return (
    <section ref={ref} data-tone="dark" className="relative h-[250vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="container-x relative z-10 pt-28 sm:pt-32">
          <Reveal>
            <h2 className="display-md max-w-[22ch] text-[var(--fg)]">{title}</h2>
          </Reveal>
        </div>

        {/* The scene gets its own band between the heading and the steps, so
            the devices scale to the space left and never cover the copy. */}
        <div className="relative my-4 min-h-0 flex-1">
          {can3D && <DeviceScene progress={scrollYProgress} active={near} />}
        </div>

        {/* Steps */}
        <div className="container-x relative z-10 pb-10 sm:pb-14">
          <ol className="grid gap-3 md:max-w-none md:grid-cols-3 md:gap-8">
            {steps.slice(0, 3).map((s, i) => (
              <li
                key={s.id}
                className={cn(i === active ? undefined : "hidden md:block")}
              >
                <div className="relative mb-4 h-px w-full overflow-hidden bg-[var(--line)]">
                  <motion.span
                    className="absolute inset-y-0 left-0 bg-[var(--brand)]"
                    initial={false}
                    animate={{ width: i < active ? "100%" : i === active ? "100%" : "0%" }}
                    transition={{ duration: i === active ? 1.2 : 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <h3 className="title text-[var(--fg)]">{s.title}</h3>
                <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed text-[var(--fg-muted)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
