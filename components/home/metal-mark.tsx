import { useId } from "react";
import { MARK_PIECES } from "@/lib/mark";

/** Same seven faces as the WebGL mark, with fixed highlights and shallow edges.
 * Only the entrance moves the individual faces. After that the whole mark floats. */
export function MetalMark({ active }: { active: boolean }) {
  const id = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 740 520"
      className="metal-mark h-auto w-[69%] overflow-visible"
      style={{ animationPlayState: active ? "running" : "paused" }}
    >
      <defs>
        <linearGradient id={id + "silver"} x1="0" y1="1" x2=".55" y2="0">
          <stop stopColor="#627790" />
          <stop offset=".5" stopColor="#c8ddf2" />
          <stop offset=".75" stopColor="#fff" />
          <stop offset="1" stopColor="#cce5ff" />
        </linearGradient>
        <linearGradient id={id + "navy"} x1=".2" y1=".9" x2=".68" y2="0">
          <stop stopColor="#365478" />
          <stop offset=".42" stopColor="#75a4da" />
          <stop offset=".74" stopColor="#c8eaff" />
          <stop offset=".82" stopColor="#edfaff" />
          <stop offset="1" stopColor="#88bbfa" />
        </linearGradient>
        <linearGradient id={id + "graphite"} x1="0" y1="1" x2=".45" y2="0">
          <stop stopColor="#2e4664" />
          <stop offset=".65" stopColor="#7a99bd" />
          <stop offset="1" stopColor="#d3e8ff" />
        </linearGradient>
        <linearGradient id={id + "edge"} x2=".2" y2="1">
          <stop stopColor="#c9f6ff" />
          <stop offset=".5" stopColor="#74bbf6" />
          <stop offset="1" stopColor="#173f7d" />
        </linearGradient>
      </defs>
      {MARK_PIECES.map((piece, i) => {
        const points = piece.points.map(([x, y]) => `${x},${y}`).join(" ");
        return (
          <g key={i} style={{ animationDelay: `${i * 45}ms` }}>
            <polygon points={points} transform="translate(9 7)" fill={`url(#${id}edge)`} />
            <polygon points={points} fill={`url(#${id}${piece.tone})`} stroke="#d2efff" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}
