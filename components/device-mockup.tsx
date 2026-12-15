"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import { cn } from "@/lib/cn";

/**
 * A screenshot inside a screen that pans down through the page as the mockup
 * scrolls past, so a tall full-page capture reads like someone browsing it.
 */
function ScrollingShot({
  src,
  alt,
  progress,
  sizes,
}: {
  src: string;
  alt: string;
  progress: MotionValue<number>;
  sizes: string;
}) {
  const reduce = usePrefersReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(0);
  const y = useTransform(progress, [0.15, 0.85], [0, -overflow], { clamp: true });

  return (
    <div ref={frame} className="absolute inset-0 overflow-hidden bg-black">
      {src ? (
        <motion.div style={reduce ? undefined : { y }} className="absolute inset-x-0 top-0">
          <Image
            src={src}
            alt={alt}
            width={1440}
            height={4000}
            sizes={sizes}
            unoptimized={src.startsWith("/api/")}
            className="h-auto w-full"
            onLoad={(e) => {
              const img = e.currentTarget;
              const box = frame.current;
              if (!box) return;
              const rendered = (img.naturalHeight / img.naturalWidth) * box.clientWidth;
              setOverflow(Math.max(0, rendered - box.clientHeight));
            }}
          />
        </motion.div>
      ) : null}
    </div>
  );
}

/** Laptop with a phone leaning in front of it, built in CSS so screenshots stay crisp. */
export function DeviceMockup({
  desktop,
  mobile,
  name,
  className,
}: {
  desktop: string;
  mobile: string;
  name: string;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const laptopY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [120, -90]);
  const tilt = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -6]);

  return (
    <div ref={ref} className={cn("relative mx-auto w-full max-w-[980px] [perspective:1800px]", className)}>
      <motion.div style={reduce ? undefined : { y: laptopY, rotateX: tilt }} className="relative mx-[4%] origin-bottom">
        {/* lid */}
        <div className="relative rounded-[2.2%/3.4%] bg-[#0c0f15] p-[1.6%] shadow-[0_0_0_1px_rgb(255_255_255/0.07)_inset,0_50px_100px_-30px_rgb(0_0_0/0.55)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[0.6%]">
            <ScrollingShot src={desktop} alt={`${name} website on a laptop`} progress={scrollYProgress} sizes="(min-width: 1024px) 900px, 92vw" />
          </div>
        </div>
        {/* base */}
        <div className="relative -mx-[5%] h-[14px] rounded-b-[18px] rounded-t-[3px] bg-[#c3cad5] shadow-[0_-1px_0_rgb(255_255_255/0.5)_inset,0_20px_40px_-14px_rgb(0_0_0/0.5)] sm:h-[18px]">
          <div className="absolute left-1/2 top-0 h-[40%] w-[16%] -translate-x-1/2 rounded-b-[8px] bg-[#9fa8b6]" />
        </div>
      </motion.div>

      {mobile && (
        <motion.div
          style={reduce ? undefined : { y: phoneY }}
          className="absolute -bottom-[6%] right-0 w-[23%] min-w-[92px] sm:right-[1%]"
        >
          <div className="relative rounded-[18%/8.5%] bg-[#1b1f27] p-[3.5%] shadow-[0_0_0_1px_rgb(255_255_255/0.1)_inset,0_40px_80px_-20px_rgb(0_0_0/0.6)]">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[14%/6.6%]">
              <ScrollingShot src={mobile} alt={`${name} website on a phone`} progress={scrollYProgress} sizes="240px" />
              <div className="absolute left-1/2 top-[2.2%] h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
