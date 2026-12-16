import type { MarkTone } from "@/lib/mark";

// Each metal uses the same base color as its matching navbar polygon.
const metals: Record<MarkTone, string[]> = {
  navy: ["#ffffff", "var(--mark-navy)", "#b5c6d9", "#ffffff", "#dce6f1"],
  silver: ["#d7f4ff", "var(--mark-silver)", "#418aca", "#b3e5ff", "#5e9edd"],
  graphite: ["#aecbed", "var(--mark-graphite)", "#415d82", "#accced", "#587a9f"],
};

export function MarkGradients({ id }: { id: string }) {
  return Object.entries(metals).map(([tone, colors]) => (
    <linearGradient key={tone} id={id + tone} x1=".25" y1="0" x2=".68" y2="1">
      {colors.map((color, index) => <stop key={index} offset={index / (colors.length - 1)} stopColor={color} />)}
    </linearGradient>
  ));
}
