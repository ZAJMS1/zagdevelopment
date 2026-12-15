"use client";

import dynamic from "next/dynamic";
import { useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import { WordsReveal } from "@/components/reveal";
import { MetalMark } from "./metal-mark";
import { LightTrails } from "@/components/light-trails";
import { useCan3D, useNearViewport } from "@/components/three/use-webgl";
import type { HomeContent } from "@/lib/content/types";

const MarkScene = dynamic(() => import("@/components/three/mark-scene"), { ssr: false });

export function Hero({ home, availability, location, exploreHref }: {
  home: HomeContent;
  availability: string;
  location: string;
  exploreHref: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const can3D = useCan3D();
  const visible = useNearViewport(ref, "0px");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const proximity = useMotionValue(0);
  const drift = useSpring(useTransform(x, [-1, 1], [-26, 26]), { stiffness: 60, damping: 18 });
  const lift = useSpring(useTransform(y, [-1, 1], [-44, 44]), { stiffness: 60, damping: 18 });

  function follow(event: PointerEvent) {
    if (!stage.current || !can3D) return;
    const rect = stage.current.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - 0.5;
    const dy = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(Math.tanh(dx * 2.8));
    y.set(Math.tanh(dy * 2.8));
    proximity.set(Math.max(0, Math.min(1, 2 - Math.hypot(dx * 3.6, dy * 4.6))));
  }

  return (
    <section ref={ref} data-tone="dark" className="home-hero" onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={() => { x.set(0); y.set(0); proximity.set(0); }}
    >
      <div className="studio-width flex flex-col">
        <div className="hero-layout">
          <div className="hero-copy">
            <WordsReveal as="h1" immediate text={home.heroTitle} className="hero-title" />
            <p className="lede mt-6 max-w-[42ch]">{home.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <ButtonLink href={home.primaryCta.href} size="lg">
                {home.primaryCta.label}
              </ButtonLink>
              <ButtonLink href={home.secondaryCta.href} size="lg" variant="secondary" className="border-white/25 bg-transparent hover:border-[var(--brand)] hover:text-[var(--brand)]">
                <svg aria-hidden viewBox="0 0 18 18" className="size-4 fill-none stroke-current stroke-[1.5] transition-transform duration-500 group-hover/btn:rotate-90">
                  <rect x="1" y="1" width="6" height="6" rx="1" />
                  <rect x="11" y="1" width="6" height="6" rx="1" />
                  <rect x="1" y="11" width="6" height="6" rx="1" />
                  <rect x="11" y="11" width="6" height="6" rx="1" />
                </svg>
                {home.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>

          <div aria-hidden ref={stage} className="mark-stage">
            <motion.div className="hero-light" style={{ x: drift, y: lift, animationPlayState: visible ? "running" : "paused" }}>
              <LightTrails />
            </motion.div>
            <div className="mark-object">
              {can3D ? (
                <MarkScene progress={scrollYProgress} active={visible} x={x} y={y} proximity={proximity} />
              ) : (
                <MetalMark active={visible} />
              )}
            </div>
          </div>
        </div>
        <div className="hero-foot">
          <a href={exploreHref} className="group inline-flex min-h-11 items-center gap-3 hover:text-[var(--brand)]">
            <span aria-hidden className="flex h-6 w-4 justify-center rounded-full border border-current pt-1">
              <span className="h-1.5 w-0.5 rounded-full bg-current transition-transform group-hover:translate-y-1" />
            </span>
            Scroll to explore
          </a>
          <div className="flex items-center gap-6">
            <span className="hidden sm:inline">{location}</span>
            {availability && <span className="availability">{availability}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
