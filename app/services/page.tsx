import type { Metadata } from "next";
import { Check } from "@/components/page-hero";
import { ServiceComparison } from "@/components/service-comparison";
import { WordsReveal } from "@/components/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Custom websites, website rebuilds, and monthly maintenance for small businesses.",
};

function SiteIcon({ rebuild }: { rebuild: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 64 56" className="site-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      {rebuild && <rect x="13" y="3" width="47" height="36" rx="4" className="text-steel" />}
      <g className="site-window">
        <rect x="4" y="12" width="47" height="36" rx="4" fill="white" />
        <path d="M4 22H51M11 17h2m3 0h2m3 0h2" />
        <path d="M12 30h18m-18 6h12" stroke="#3472b5" />
      </g>
      {rebuild ? (
        <path d="m34 42 17-17 6 6-17 17-9 3z" fill="#9ad8ff" />
      ) : (
        <g><circle cx="49" cy="41" r="12" fill="#9ad8ff" /><path d="M43 41h12m-6-6v12" /></g>
      )}
    </svg>
  );
}

export default async function ServicesPage() {
  const { services, home } = await getContent();

  return (
    <>
      <section data-tone="dark" className="studio-intro">
        <div className="studio-width studio-split">
          <div>
            <WordsReveal as="h1" immediate text={services.title} className="studio-title" />
            <p className="lede mt-6 max-w-[44ch]">{services.intro}</p>
            <a href="#included" className="studio-jump">See what’s included</a>
          </div>
          <ServiceComparison />
        </div>
      </section>

      <section id="included" data-tone="light" className="bg-white py-16 sm:py-24">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-24">
            {services.items.map(item => (
              <article key={item.id} className="service-item">
                <div className="flex items-center gap-4 sm:gap-6">
                  <SiteIcon rebuild={item.id === "rebuild"} />
                  <h2 className="display-md">{item.name}</h2>
                </div>
                <p className="mt-6 max-w-[48ch] leading-relaxed text-[var(--fg-muted)]">{item.summary}</p>
                <ul className="mt-7">
                  {item.bullets.map(b => (
                    <li key={b} className="flex gap-3 border-t border-[var(--line)] py-3 text-base">
                      <Check className="!text-blue" />{b}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-[var(--line)] pt-9">
            <p className="text-[var(--fg-muted)]">Both include a monthly plan for hosting, updates and edits.</p>
            <ButtonLink href="/pricing" className="bg-navy text-snow hover:bg-blue">See pricing and coverage</ButtonLink>
          </div>
        </div>
      </section>

      <section data-tone="dark" className="service-extras py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
          <h2 className="display-lg">{services.addOnsTitle}</h2>
          <div>
            {services.addOns.map((item, index) => (
              <details key={item.id} open={index === 0} className="border-t border-[var(--line)] last:border-b">
                <summary className="flex cursor-pointer items-center justify-between gap-5 py-5 text-lg font-semibold tracking-tight hover:text-ice sm:text-xl">
                  {item.title}
                  <span aria-hidden />
                </summary>
                <p className="max-w-[52ch] pb-6 pr-6 text-base leading-relaxed text-[var(--fg-muted)]">{item.body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Cta title={home.ctaTitle} body={home.ctaBody} />
    </>
  );
}
