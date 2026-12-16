"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { MARK_BOX, MARK_PIECES, type MarkTone } from "@/lib/mark";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import type { Founder } from "@/lib/content/types";

// Each letter is cut into facets. Their destinations are the same seven
// polygons used for the header mark and the metal sculpture on the homepage.
const facets = [
  // Z
  { piece: 1, corners: [0, 1, 1, 2, 2, 0, 0], arc: -24, points: "42,95 255,95 255,140 174,205 103,205 179,141 42,141" },
  { piece: 3, corners: [0, 3, 2, 1, 1, 1, 0], arc: 55, points: "42,264 99,209 170,209 116,264 255,264 255,310 42,310" },
  // A
  { piece: 4, corners: [0, 3, 2, 1], arc: 25, points: "332,310 419,95 476,95 384,310" },
  { piece: 2, corners: [1, 2, 2, 2, 3, 3, 3, 0], arc: -20, points: "478,102 568,310 513,310 498,272 405,272 423,228 480,228 456,157" },
  // G
  { piece: 0, corners: [3, 0, 0, 1, 2, 2, 3, 3], arc: -103, points: "643,193 643,140 688,95 857,95 857,141 709,141 693,157 693,193" },
  { piece: 5, corners: [2, 2, 2, 1, 1, 1, 0, 0], arc: 52, points: "643,198 693,198 693,248 709,264 802,264 802,310 688,310 643,265" },
  { piece: 6, corners: [0, 1, 2, 3, 0, 0], arc: 16, points: "744,187 857,187 857,310 807,310 807,229 744,229" },
] as const;

// Walk each outline in the same direction. Repeated corners close the
// cutouts in the strokes without twisting the face inside out.
const target = facets.map(({ piece, corners }) => {
  const { x, y, width, height } = MARK_BOX;
  const dest = MARK_PIECES[piece].points.map(([px, py]) =>
    `${450 + (px - x - width / 2) * .74},${206 + (py - y - height / 2) * .74}`);
  return corners.map(vertex => dest[vertex]).join(" ");
});

const metals: Record<MarkTone, string[]> = {
  navy: ["#d7f4ff", "#67baff", "#3477ba", "#b3e5ff", "#5e9edd"],
  silver: ["#ffffff", "#cde6ff", "#8399b8", "#f6fdff", "#b1c9e5"],
  graphite: ["#aecbed", "#7698bd", "#415d82", "#accced", "#587a9f"],
};

export function FounderMark({ founders }: { founders: Founder[] }) {
  const id = useId();
  const stage = useRef<HTMLElement>(null);
  const visible = useInView(stage, { once: true, amount: .65 });
  const reduce = usePrefersReducedMotion();
  const [joined, setJoined] = useState(false);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!visible || manual || reduce) return;
    const timer = window.setTimeout(() => setJoined(true), 2300);
    return () => window.clearTimeout(timer);
  }, [visible, manual, reduce]);

  return (
    <figure ref={stage} className="founder-mark">
      <svg aria-hidden viewBox="0 0 900 480" className="block w-full overflow-visible">
        <defs>
          {Object.entries(metals).map(([tone, colors]) => (
            <linearGradient key={tone} id={id + tone} x1=".25" y1="0" x2=".68" y2="1">
              {colors.map((color, index) => <stop key={color} offset={index / 4} stopColor={color} />)}
            </linearGradient>
          ))}
          <g id={id + "faces"}>
            {facets.map(({ piece, points, arc }, index) => {
              const delay = (joined ? index : facets.length - index - 1) * .055;
              return (
                <motion.g key={piece} initial={false}
                  animate={{ y: reduce ? 0 : [0, joined ? arc : arc * .85, 0] }}
                  transition={{ delay: reduce ? 0 : delay, duration: reduce ? 0 : 1, ease: [.42, 0, .58, 1] }}
                >
                  <motion.polygon
                    initial={false}
                    animate={{ points: joined ? target[index] : points }}
                    transition={reduce ? { duration: 0 } : { delay, duration: 1, ease: [.56, 0, .22, 1] }}
                    fill={`url(#${id}${MARK_PIECES[piece].tone})`}
                    stroke="#d5f1ff" strokeOpacity=".65" strokeWidth="1.2" strokeLinejoin="round"
                  />
                </motion.g>
              );
            })}
          </g>
          <mask id={id + "shine"} style={{ maskType: "alpha" }}>
            <use href={`#${id}faces`} />
          </mask>
          <linearGradient id={id + "beam"}>
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".6" stopColor="white" stopOpacity=".7" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="#95cfff" fill="none" opacity=".25">
          <path d="M0 30H900 M0 385H900 M30 0V415 M870 0V415" strokeDasharray="4 7" />
          <path d="M18 30h24m-12 -12v24m828 -12h24m-12 -12v24M18 385h24m-12 -12v24m828 -12h24m-12 -12v24" strokeWidth="3" />
        </g>
        <use href={`#${id}faces`} x="5" y="9" opacity=".36" />
        <use href={`#${id}faces`} />
        {joined && !reduce && (
          <g mask={`url(#${id}shine)`}>
            <motion.path d="M0 0h125L-25 420h-125Z" fill={`url(#${id}beam)`}
              initial={{ x: -150 }} animate={{ x: 1050 }}
              transition={{ delay: 1.1, duration: .9, ease: [.25, .1, .25, 1] }} />
          </g>
        )}
        <g fill="#c1e8ff" textAnchor="middle" fontWeight="550" fontSize="32">
          <g className="founder-label" opacity={joined ? 0 : 1}>
            {["Z", "A", "G"].map((letter, i) => (
              <text key={letter} x={150 + i * 300} y="453">
                {founders.find(f => f.name.startsWith(letter))?.name.split(" ")[0] ?? letter}
              </text>
            ))}
          </g>
          <text x="450" y="453" letterSpacing="6" className="founder-label" opacity={joined ? 1 : 0}>ZAG DEVELOPMENT</text>
        </g>
      </svg>
      <figcaption className="mt-5 text-center">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-ice/30 px-5 text-sm font-medium text-ice transition-colors hover:border-ice hover:bg-ice/10"
          onClick={() => { setManual(true); setJoined(!joined); }}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
            <path d="m12 3 10 5-10 5L2 8zM2 13l10 5 10-5M2 18l10 5 10-5" />
          </svg>
          {joined ? "Show the initials" : "Build the logo"}
        </button>
      </figcaption>
    </figure>
  );
}
