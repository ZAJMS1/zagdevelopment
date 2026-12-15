"use client";

import { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMediaQuery } from "@/components/use-media-query";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import { scrollToY } from "@/components/smooth-scroll";
import { cn } from "@/lib/cn";
import type { TextItem } from "@/lib/content/types";

const EASE = [0.16, 1, 0.3, 1] as const;

/** A page layout that draws itself block by block. */
function LayoutVisual({ on }: { on: boolean }) {
  const blocks = [
    { x: 6, y: 8, w: 88, h: 7, c: "bg-[var(--color-navy)]" },
    { x: 6, y: 22, w: 52, h: 12, c: "bg-[var(--fg-subtle)]" },
    { x: 6, y: 38, w: 40, h: 4, c: "bg-[var(--line)]" },
    { x: 6, y: 46, w: 22, h: 7, c: "bg-[var(--color-blue)] rounded-full" },
    { x: 62, y: 22, w: 32, h: 31, c: "bg-[var(--color-paper-2)]" },
    { x: 6, y: 62, w: 27, h: 28, c: "bg-[var(--color-paper-2)]" },
    { x: 37, y: 62, w: 27, h: 28, c: "bg-[var(--color-paper-2)]" },
    { x: 68, y: 62, w: 26, h: 28, c: "bg-[var(--color-paper-2)]" },
  ];
  return (
    <div className="relative mx-auto aspect-[16/10] w-full max-w-[340px] rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-[0_30px_60px_-30px_rgb(11_42_71/0.3)]">
      <div className="relative h-full w-full">
        {blocks.map((b, i) => (
          <motion.div
            key={i}
            className={cn("absolute rounded-[5px] origin-left", b.c)}
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={on ? { scaleX: 1, opacity: 1 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 + i * 0.09 }}
          />
        ))}
        <motion.div
          className="absolute h-3 w-3 rounded-full border-2 border-white bg-[var(--color-navy)] shadow"
          initial={{ left: "90%", top: "90%", opacity: 0 }}
          animate={on ? { left: ["90%", "30%", "18%"], top: ["90%", "40%", "49%"], opacity: 1 } : {}}
          transition={{ duration: 1.6, ease: EASE, delay: 1 }}
        />
      </div>
    </div>
  );
}

/** A phone search where the business's own site comes up and its page
    draws in. Illustrative only: it shows no scores or timings. */
function SearchVisual({ on }: { on: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[320px] space-y-2.5 text-[14px]">
      <div className="flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
        <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4 shrink-0 text-[var(--fg-subtle)]">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <motion.span
          className="overflow-hidden whitespace-nowrap text-[var(--fg)]"
          initial={{ width: 0 }}
          animate={on ? { width: "auto" } : {}}
          transition={{ duration: 1.1, ease: "linear", delay: 0.3 }}
        >
          juice bar near me
        </motion.span>
      </div>
      <motion.div
        className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
        initial={{ opacity: 0, y: 10 }}
        animate={on ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 1.6 }}
      >
        <p className="font-mono text-[11.5px] text-[var(--fg-subtle)]">sunpeel.example</p>
        <p className="mt-0.5 font-semibold text-[var(--fg)]">Sunpeel Juice Co., Springfield</p>
        <p className="mt-0.5 text-[12.5px] text-[var(--fg-muted)]">Open today until 3 PM. Order pickup online.</p>
      </motion.div>
      <div className="space-y-2 px-1 pt-1">
        {[88, 64].map((w, i) => (
          <motion.div
            key={w}
            className="h-2 origin-left rounded-full bg-[var(--color-paper-2)]"
            style={{ width: `${w}%` }}
            initial={{ scaleX: 0 }}
            animate={on ? { scaleX: 1 } : {}}
            transition={{ duration: 0.7, ease: EASE, delay: 2 + i * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

/** Freedom to leave: each condition switches on in turn. */
function OwnVisual({ on }: { on: boolean }) {
  const rows = ["Domain in your name", "Cancel anytime", "Buyout option"];
  return (
    <div className="mx-auto w-full max-w-[320px] space-y-2.5">
      {rows.map((label, i) => (
        <div key={label} className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          <span className="text-[14px] font-medium">{label}</span>
          <span className="relative flex h-[26px] w-[44px] items-center rounded-full bg-[var(--color-paper-2)]">
            <motion.span
              className="absolute inset-0 rounded-full bg-[var(--brand)]"
              initial={{ opacity: 0 }}
              animate={on ? { opacity: 1 } : {}}
              transition={{ duration: 0.4, delay: 0.5 + i * 0.35 }}
            />
            <motion.span
              className="relative h-[22px] w-[22px] rounded-full bg-[var(--surface)] shadow-[0_2px_6px_rgb(0_0_0/0.2)]"
              initial={{ x: 2 }}
              animate={on ? { x: 20 } : {}}
              transition={{ type: "spring", stiffness: 500, damping: 30, delay: 0.5 + i * 0.35 }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

/** A quick support exchange. */
function SupportVisual({ on }: { on: boolean }) {
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-2.5 text-[14px]">
      <motion.div
        className="max-w-[80%] self-start rounded-[20px] rounded-bl-md bg-[var(--surface)] px-4 py-2.5"
        initial={{ opacity: 0, y: 14, scale: 0.92 }}
        animate={on ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
      >
        Can you update our holiday hours?
      </motion.div>
      <motion.div
        className="flex gap-1 self-end rounded-[20px] rounded-br-md bg-[var(--brand)] px-4 py-3.5"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={on ? { opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 0.8] } : {}}
        transition={{ duration: 1.6, times: [0, 0.15, 0.85, 1], delay: 1 }}
      >
        {[0, 1, 2].map((d) => (
          <motion.span
            key={d}
            className="h-1.5 w-1.5 rounded-full bg-[var(--on-brand)]/80"
            animate={on ? { y: [0, -3, 0] } : {}}
            transition={{ duration: 0.6, repeat: 2, delay: 1 + d * 0.12 }}
          />
        ))}
      </motion.div>
      <motion.div
        className="-mt-[42px] max-w-[80%] self-end rounded-[20px] rounded-br-md bg-[var(--brand)] px-4 py-2.5 text-[var(--on-brand)]"
        initial={{ opacity: 0, y: 10, scale: 0.92 }}
        animate={on ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 2.5 }}
      >
        Done. They&apos;re live on the site now.
      </motion.div>
      <motion.span
        className="self-end text-[11px] text-[var(--fg-subtle)]"
        initial={{ opacity: 0 }}
        animate={on ? { opacity: 1 } : {}}
        transition={{ delay: 2.9 }}
      >
        Delivered, 9:14 AM
      </motion.span>
    </div>
  );
}

const VISUALS = [LayoutVisual, SearchVisual, OwnVisual, SupportVisual];

/**
 * The bar under the point in focus. It follows the visitor's scroll, so it
 * shows how much further to go before the next point.
 */
function StepFill({ progress, index, count }: { progress: MotionValue<number>; index: number; count: number }) {
  const scaleX = useTransform(progress, (p) => Math.min(1, Math.max(0, p * count - index)));
  return (
    <span aria-hidden className="absolute inset-x-5 bottom-0 h-[3px] overflow-hidden rounded-full bg-[var(--color-paper-2)] sm:inset-x-6">
      <motion.span className="block h-full origin-left rounded-full bg-[var(--color-blue)]" style={{ scaleX }} />
    </span>
  );
}

/**
 * A pinned section with four points and one stage. As the visitor scrolls, the
 * section holds still and steps through the points one by one, the same way the
 * laptop scene above it does. Once a point is in focus, its animation plays at
 * its own pace. The bar under it follows the scroll, showing how far it is to
 * the next point. Picking a point scrolls straight to its step.
 */
type OfferProps = { title: string; intro: string; points: TextItem[] };

// A fixed-height stage cannot contain a visual and four expanded rows on
// small screens. Let each example take the space its own copy needs.
function OfferExample({ point, index }: { point: TextItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.25 });
  const Visual = VISUALS[index];
  return (
    <div ref={ref}>
      {Visual && (
        <div aria-hidden className="mb-6 flex min-h-64 items-center justify-center rounded-[20px] bg-[var(--surface-2)] px-5 py-7">
          <div className="w-full"><Visual on={visible} /></div>
        </div>
      )}
      <h3 className="title">{point.title}</h3>
      <p className="mt-3 text-[var(--fg-muted)]">{point.body}</p>
    </div>
  );
}

export function Offer(props: OfferProps) {
  const reduce = usePrefersReducedMotion();
  const compact = useMediaQuery("(max-width: 63.99rem), (max-height: 39rem)");
  const { title, intro, points } = props;
  if (reduce || compact) {
    return (
      <section data-tone="light" className="py-20">
        <div className="container-x">
          <h2 className="display-lg max-w-3xl">{title}</h2>
          <p className="lede mt-6 max-w-[52ch]">{intro}</p>
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {points.map((point, index) => reduce ? (
              <div key={point.id} className="border-t border-[var(--line)] pt-6">
                <h3 className="title">{point.title}</h3>
                <p className="mt-3 text-[var(--fg-muted)]">{point.body}</p>
              </div>
            ) : <OfferExample key={point.id} point={point} index={index} />)}
          </div>
        </div>
      </section>
    );
  }

  return <AnimatedOffer {...props} />;
}

function AnimatedOffer({ title, intro, points }: OfferProps) {
  const track = useRef<HTMLDivElement>(null);
  const count = Math.min(points.length, VISUALS.length);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  // True once the frame has pinned. Nothing opens or plays before then, so the
  // first point starts the moment the visitor is locked in, not on the way in.
  const [locked, setLocked] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setLocked(p > 0);
    setActive(Math.min(count - 1, Math.max(0, Math.floor(p * count))));
  });

  // Scroll to the middle of a point's step, so it shows and starts filling.
  const select = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    scrollToY(top + run * ((i + 0.08) / count));
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowDown" ? 1 : count - 1)) % count;
    select(next);
    document.getElementById(`offer-tab-${points[next].id}`)?.focus();
  };

  const Visual = VISUALS[active];
  const current = points[active];

  return (
    <section data-tone="light" className="relative pt-28 sm:pt-36">
      <div className="container-x">
        <div className="max-w-3xl">
          <h2 className="display-lg">{title}</h2>
          <p className="lede mt-6 max-w-[52ch]">{intro}</p>
        </div>
      </div>

      {/* The track is tall so the pinned frame inside it has room to step. */}
      <div ref={track} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-[100svh] items-start pt-24 lg:items-center lg:pt-16">
          <div className="container-x grid w-full items-center gap-6 sm:gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div role="tablist" aria-orientation="vertical" aria-label={title} className="order-2 flex flex-col gap-1.5 lg:order-1">
              {points.slice(0, count).map((point, i) => {
                const on = locked && i === active;
                return (
                  <button
                    key={point.id}
                    id={`offer-tab-${point.id}`}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-controls="offer-stage"
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={cn(
                      "relative rounded-[20px] px-5 pb-4 pt-3.5 text-left transition-colors duration-300 sm:px-6 sm:pt-4 sm:pb-5",
                      on ? "bg-[var(--surface)]" : "hover:bg-[var(--surface)]/60",
                    )}
                  >
                    <span
                      className={cn(
                        "title block transition-colors duration-300",
                        on ? "text-[var(--fg)]" : "text-[var(--fg-subtle)]",
                      )}
                    >
                      {point.title}
                    </span>
                    <span
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)]",
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-2 text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{point.body}</span>
                      </span>
                    </span>
                    {on && <StepFill progress={scrollYProgress} index={i} count={count} />}
                  </button>
                );
              })}
            </div>

            <div
              id="offer-stage"
              role="tabpanel"
              aria-labelledby={current ? `offer-tab-${current.id}` : undefined}
              className="order-1 flex aspect-[16/11] max-h-[38svh] items-center justify-center rounded-[20px] bg-[var(--surface-2)] px-6 sm:aspect-[4/3] lg:order-2 lg:max-h-[64svh]"
            >
              {/* Keyed by the point and the lock, so each animation plays from the start once pinned. */}
              {Visual && (
                <div key={`${active}-${locked}`} className="w-full sm:scale-110 lg:scale-[1.3]">
                  <Visual on={locked} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
