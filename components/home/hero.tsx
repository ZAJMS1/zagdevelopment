"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { motion, useScroll } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import { WordsReveal } from "@/components/reveal";
import { ZagMark } from "@/components/zag-mark";
import { useCan3D, useNearViewport } from "@/components/three/use-webgl";
import type { HomeContent } from "@/lib/content/types";

const MarkScene = dynamic(() => import("@/components/three/mark-scene"), { ssr: false });

/**
 * The landing hero. The ZAG mark is the subject, so it is drawn large: on wide
 * screens it fills the right side and just meets the right edge, on phones it
 * sits above the headline and just meets both sides.
 * It sits on paper in its original colors.
 */
export function Hero({ home }: { home: HomeContent }) {
  const ref = useRef<HTMLElement>(null);
  const can3D = useCan3D();
  const visible = useNearViewport(ref, "0px");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  return (
    <section
      ref={ref}
      data-tone="light"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden lg:justify-center"
    >
      {/* The mark. Its box is larger than the space it shows in, and the
          section clips it, so the logo always runs off the page. */}
      <div
        aria-hidden
        className="pointer-events-none relative h-[46svh] min-h-[300px] w-full lg:absolute lg:inset-0 lg:h-auto"
      >
        <div className="absolute left-1/2 top-[52%] aspect-[1.25] w-[148vw] max-w-none -translate-x-1/2 -translate-y-1/2 sm:w-[120vw] lg:left-[74%] lg:top-[55%] lg:w-[min(81vw,160svh)] lg:-translate-x-1/2">
          {can3D ? (
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
            >
              <MarkScene progress={scrollYProgress} active={visible} />
            </motion.div>
          ) : can3D === false ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <ZagMark className="h-auto w-[80%]" />
            </div>
          ) : null}
        </div>
      </div>

      <div className="container-x relative z-10 pb-20 lg:pb-0 lg:pt-20">
        <div className="max-w-[34rem] lg:max-w-[min(40vw,36rem)]">
          <WordsReveal
            as="h1"
            immediate
            delay={0.4}
            text={home.heroTitle}
            className="display-xl text-[var(--fg)]"
          />

          <p className="lede mt-6 max-w-[44ch]">{home.heroSubtitle}</p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={home.primaryCta.href} size="lg">
              {home.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={home.secondaryCta.href} size="lg" variant="ghost" className="px-0">
              {home.secondaryCta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
