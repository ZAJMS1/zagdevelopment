import type { Metadata } from "next";
import { PageHero, Check } from "@/components/page-hero";
import Link from "next/link";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Custom websites, website rebuilds, and monthly maintenance for small businesses.",
};

export default async function ServicesPage() {
  const { services, home } = await getContent();

  return (
    <>
      <PageHero title={services.title} intro={services.intro} />

      <section data-tone="light" className="py-24 sm:py-32">
        <div className="container-x grid gap-x-20 gap-y-16 lg:grid-cols-2">
          {services.items.map((item) => (
            <article key={item.id}>
              <h2 className="display-md">{item.name}</h2>
              <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-[var(--fg-muted)]">{item.summary}</p>
              <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                {item.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 text-[15px]">
                    <Check />
                    {b}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="container-x mt-14 text-[16px] text-[var(--fg-muted)]">
          Both come with the monthly plan for hosting, updates, and edits.{" "}
          <Link
            href="/pricing"
            className="font-medium text-[var(--fg)] underline decoration-[var(--line)] decoration-2 underline-offset-4 hover:decoration-[var(--fg)]"
          >
            See what the plan covers
          </Link>
          .
        </p>
      </section>

      <section data-tone="light" className="bg-[var(--surface)] py-24 sm:py-32">
        <div className="container-x">
          <h2 className="display-lg max-w-[20ch]">{services.addOnsTitle}</h2>
          <div className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {services.addOns.map((a) => (
              <div key={a.id}>
                <h3 className="title">{a.title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Cta title={home.ctaTitle} body={home.ctaBody} />
    </>
  );
}
