"use client";

import Image from "next/image";
import { useId, useState } from "react";

export function ServiceComparison() {
  const [selection, setReveal] = useState<number | null>(null);
  const reveal = selection ?? 56;
  const caption = useId();
  return (
    <figure className="service-demo">
      <div className="demo-screen" data-start={selection === null}>
        <Image src="/showcase/sunpeel-design.jpg" alt="The Sunpeel sample website as a wireframe" fill sizes="(min-width: 1024px) 640px, 100vw" loading="eager" />
        <Image src="/showcase/sunpeel-desktop.jpg" alt="The finished juice bar design with sliced citrus on bright yellow" fill sizes="(min-width: 1024px) 640px, 100vw" loading="eager"
          style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }} />
        <div aria-hidden className="demo-divider" style={{ transform: `translateX(${reveal}%)` }}>
          <span style={{ left: `${(50 - reveal) * .46}px` }} />
        </div>
        <input
          type="range" min="0" max="100" value={reveal}
          aria-label="Reveal the finished design" aria-describedby={caption}
          aria-valuetext={`${reveal}% finished design, ${100 - reveal}% wireframe`}
          onFocus={() => setReveal(reveal)}
          onChange={event => setReveal(event.target.valueAsNumber)}
        />
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-2 text-sm">
        <button type="button" className="min-h-11 font-semibold text-ice hover:underline" onClick={() => setReveal(0)}>Wireframe</button>
        <span id={caption} className="text-center text-[var(--fg-muted)]">Drag to compare<span className="hidden sm:inline"> the sample site</span></span>
        <button type="button" className="min-h-11 font-semibold text-ice hover:underline" onClick={() => setReveal(100)}>Finished site</button>
      </figcaption>
    </figure>
  );
}
