import { useId } from "react";
import { MarkGradients } from "@/components/mark-gradients";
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
        <MarkGradients id={id} />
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
