import type { ReactNode } from "react";
import { PageHero } from "@/components/page-hero";

export const LEGAL_UPDATED = "December 5, 2026";

/** Shared layout for the privacy policy and terms: a heading, then readable prose. */
export function LegalPage({ title, intro, updated = LEGAL_UPDATED, children }: { title: string; intro: string; updated?: string; children: ReactNode }) {
  return (
    <>
      <PageHero title={title} intro={intro} />
      <section data-tone="light" className="py-20 sm:py-28">
        <div className="container-x">
          <p className="text-[15px] text-[var(--fg-subtle)]">Last updated {updated}</p>
          <div className="mt-10 max-w-[68ch] space-y-14">{children}</div>
        </div>
      </section>
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[clamp(1.35rem,2vw,1.6rem)] font-[720] leading-snug tracking-[-0.015em] [font-stretch:106%]">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-[16.5px] leading-relaxed text-[var(--fg-muted)] [&_a]:font-medium [&_a]:text-[var(--fg)] [&_a]:underline [&_a]:decoration-[var(--line)] [&_a]:decoration-2 [&_a]:underline-offset-4 hover:[&_a]:decoration-[var(--fg)] [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-[var(--fg)] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
