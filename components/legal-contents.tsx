"use client";

import { useEffect, useState } from "react";

type Entry = { id: string; label: string };

export function LegalContents({ sections }: { sections: Entry[] }) {
  const [current, setCurrent] = useState(sections[0].id);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!);
    function update() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const active = atEnd ? targets.at(-1) : targets.findLast((target) => target.getBoundingClientRect().top <= 135);
      setCurrent((active ?? targets[0]).id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  const links = sections.map(({ id, label }, i) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={current === id ? "location" : undefined}
      onClick={(event) => {
        // Let the browser handle the hash and focus, without a second scroll from Lenis.
        event.stopPropagation();
        const menu = event.currentTarget.closest("details");
        if (menu) menu.open = false;
      }}
      className="flex min-h-11 items-center gap-3 border-l-2 border-[var(--line)] pl-4 text-[15px] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent-ink)] aria-[current=location]:border-[var(--accent-ink)] aria-[current=location]:font-semibold aria-[current=location]:text-[var(--accent-ink)] lg:min-h-9"
    >
      <span aria-hidden className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
      {label}
    </a>
  ));

  return (
    <nav aria-label="On this page" className="lg:top-24 lg:[@media(min-height:42rem)]:sticky">
      <div className="hidden lg:block">
        <p className="eyebrow mb-5 pt-2">On this page</p>
        {links}
      </div>
      <details className="group border-b border-[var(--line)] pb-3 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
          On this page
          <svg aria-hidden viewBox="0 0 20 20" className="size-5 text-[var(--accent-ink)]" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 10H18" />
            <path d="M10 2V18" className="group-open:hidden" />
          </svg>
        </summary>
        <div className="my-3">{links}</div>
      </details>
    </nav>
  );
}
