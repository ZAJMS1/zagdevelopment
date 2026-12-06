import { MARK_BOX, MARK_PIECES } from "@/lib/mark";

const FILL = {
  navy: "var(--mark-navy)",
  silver: "var(--mark-silver)",
  graphite: "var(--mark-graphite)",
} as const;

/** Vector ZAG mark. Inherits the graphite tone from the surrounding section. */
export function ZagMark({ className, title }: { className?: string; title?: string }) {
  const { x, y, width, height } = MARK_BOX;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {MARK_PIECES.map((piece, i) => (
        <polygon key={i} points={piece.points.map((p) => p.join(",")).join(" ")} fill={FILL[piece.tone]} />
      ))}
    </svg>
  );
}
