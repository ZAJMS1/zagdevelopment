import { useId } from "react";

/** Two fans of light. Shared coordinates keep the filaments and their moving
 * highlights on the same curve at any aspect ratio. */
function curve(i: number) {
  return `M-60 ${695 + i * 5}
    C 295 ${365 + i * 10} 432 ${960 - i * 5} 800 ${615 + i * 2}
    S 1150 ${310 + i * 11} 1520 ${55 + i * 4}`;
}

const dust = Array.from({ length: 295 }, (_, i) => ({
  x: (i * 7577) % 1440,
  y: (i * i * 43 + i * 193) % 900,
  radius: (i % 8) / 10 + 0.32,
}));

export function LightTrails() {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="none" className="light-trails">
      <defs>
        <linearGradient id={id} x2="100%" y2="0%">
          <stop stopColor="#377aff" stopOpacity=".75" />
          <stop offset=".25" stopColor="#316bea" stopOpacity=".12" />
          <stop offset=".52" stopColor="#398bff" />
          <stop offset=".66" stopColor="#bcecff" />
          <stop offset=".8" stopColor="#286fff" />
          <stop offset="1" stopColor="#77d8ff" />
        </linearGradient>
      </defs>
      <g fill="currentColor">
        {dust.map(({x, y, radius}, i) => (
          <circle key={i} cx={x} cy={y} r={radius} opacity={radius * 0.64} />
        ))}
      </g>
      <g stroke={`url(#${id})`} fill="none">
        <path className="trail-glow" d={curve(11)} strokeWidth="44" opacity=".26" style={{ filter: "blur(38px)" }} />
        <path className="trail-glow" d={curve(12)} strokeWidth="9" opacity=".62" style={{ filter: "blur(8px)" }} />
        {Array.from({ length: 54 }, (_, i) => (
          <path key={i} d={curve(i < 36 ? i * .78 : (i - 36) * 5 - 30)}
            strokeWidth={i === 16 ? 2 : .7} opacity={i === 16 ? .92 : i < 36 ? .15 + (i % 7) * .042 : .16} />
        ))}
        {[10, 12.5, 17].map((n, i) => (
          <path key={n} d={curve(n)} className="light-pulse" pathLength="100" stroke="currentColor"
            strokeWidth={1 + i * .4} style={{ animationDelay: `-${i * 2.3}s` }} />
        ))}
      </g>
    </svg>
  );
}
