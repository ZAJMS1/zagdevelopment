import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import { LegalContents } from "@/components/legal-contents";
import { LightTrails } from "@/components/light-trails";
import { WordsReveal } from "@/components/reveal";

const titles = { privacy: "Privacy policy", terms: "Terms of service" };
type DocumentName = keyof typeof titles;
type SectionProps = { title: string; label?: string; children: ReactNode };

/** Layered glass edges echo the facets in the ZAG mark. */
function DocumentMark({ document }: { document: DocumentName }) {
  const shield = document === "privacy";
  const outline = shield
    ? "M110 19 181 47V97Q181 161 110 199Q39 161 39 97V47Z"
    : "M51 21H133L178 66V196H51Z";

  return (
    <svg aria-hidden viewBox="0 0 220 220" className="hidden w-full max-w-60 justify-self-center md:block" fill="none" strokeLinejoin="round">
      <defs>
        <linearGradient id="glass" x2=".85" y2="1">
          <stop stopColor="#87ceff" stopOpacity=".55" />
          <stop offset=".52" stopColor="#1954aa" stopOpacity=".52" />
          <stop offset="1" stopColor="#071830" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="rim" x2=".3" y2="1">
          <stop stopColor="white" />
          <stop offset=".5" stopColor="#76beff" />
          <stop offset="1" stopColor="#addfff" />
        </linearGradient>
      </defs>
      <g transform="rotate(9 110 110)" stroke="url(#rim)">
        {[3, 2, 1].map((i) => (
          <path key={i} d={outline} transform={`translate(${-7 * i} ${4 * i})`} opacity={0.8 / i} fill="#0e3875" fillOpacity=".35" />
        ))}
        <path d={outline} fill="url(#glass)" strokeWidth="2" />
        {shield ? (
          <>
            <path d="M110 19V199Q39 161 39 97V47Z" fill="#b9e4ff" fillOpacity=".12" strokeOpacity=".32" />
            <path d="m76 103 23 23 45-49" strokeWidth="10" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M133 21V66H178Z" fill="#9ad8ff" fillOpacity=".45" strokeWidth="2" />
            <path d="M76 64H109M76 89H152M76 107H138" strokeWidth="4" strokeLinecap="round" />
            <path d="M76 155C128 112 97 126 87 151S119 131 113 149S132 147 132 153H152" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

export function LegalPage({ document, intro, updated, children }: {
  document: DocumentName;
  intro: string;
  updated: string;
  children: ReactElement<SectionProps>[];
}) {
  const other = document === "privacy" ? "terms" : "privacy";
  const sections = children.map(({ props }) => {
    const label = props.label ?? props.title;
    return { label, id: label.toLowerCase().replace(/\s+/g, "-") };
  });

  return (
    <>
      <header id="document-top" data-tone="dark" className="relative overflow-hidden pb-10 pt-28 sm:pb-14 sm:pt-36">
        <div className="inner-light"><LightTrails /></div>
        <div className="studio-width relative grid items-center md:grid-cols-[62%_1fr]">
          <div>
            <WordsReveal as="h1" immediate text={titles[document]} className="display-lg" />
            <p className="lede mt-5 max-w-[62ch]">{intro}</p>
            <p className="mt-6 flex items-center gap-3 text-sm text-[var(--fg-muted)]">
              <span aria-hidden className="h-px w-8 bg-ice" />
              Last updated {updated}
            </p>
          </div>
          <DocumentMark document={document} />
        </div>
      </header>
      <div data-tone="light" className="py-7 lg:py-16">
        <div className="studio-width grid items-start gap-y-9 lg:grid-cols-[27%_1fr] lg:gap-x-[7%]">
          <LegalContents sections={sections} />
          <article className="min-w-0 divide-y divide-[var(--line)]">
            {children.map((section, i) => (
              <section key={sections[i].id} id={sections[i].id} className="scroll-mt-[5.5rem] py-9 first:pt-0 sm:py-11 motion-reduce:scroll-mt-6 pointer-coarse:scroll-mt-6">
                {section}
              </section>
            ))}
            <div className="flex justify-between pt-6 text-[15px] font-medium text-[var(--accent-ink)]">
              <Link href={`/${other}`} className="hover:underline">{titles[other]}</Link>
              <a href="#document-top" className="hover:underline">Back to top</a>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}

export function LegalSection({ title, children }: SectionProps) {
  return (
    <>
      <h2 className="text-[clamp(1.4rem,2vw,1.85rem)] font-[680] leading-tight tracking-[-0.02em] [font-stretch:106%]">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-[var(--fg-muted)] [overflow-wrap:anywhere] sm:text-lg [&_a]:font-medium [&_a]:text-[var(--fg)] [&_a]:underline [&_a]:decoration-[var(--line)] [&_a]:decoration-2 [&_a]:underline-offset-4 hover:[&_a]:decoration-[var(--accent-ink)] [&_li]:pl-1 [&_li]:marker:text-[var(--accent-ink)] [&_strong]:font-semibold [&_strong]:text-[var(--fg)] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </>
  );
}
