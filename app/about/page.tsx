import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/page-hero";
import { Reveal, WordsReveal } from "@/components/reveal";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "ZAG Development is three high school students from Springfield, Missouri who build websites for local businesses.",
};

export default async function AboutPage() {
  const { about, home } = await getContent();

  return (
    <>
      <PageHero title={about.title} intro={about.intro} />

      <section data-tone="light" className="bg-[var(--surface)] py-28 sm:py-40">
        <div className="container-x max-w-5xl space-y-14">
          {about.story.map((paragraph, i) => (
            <p
              key={i}
              className="text-[clamp(1.5rem,3vw,2.5rem)] font-semibold leading-[1.25] tracking-[-0.022em] [font-stretch:104%]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section data-tone="light" className="py-24 sm:py-32">
        <div className="container-x">
          <WordsReveal text={about.teamTitle} className="display-lg max-w-[20ch]" />
          <div className="mt-16 grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {about.founders.map((f) => (
              <article key={f.id}>
                {f.photo && (
                  <div className="relative mb-6 aspect-[4/5] overflow-hidden rounded-[18px] bg-[var(--surface-2)]">
                    <Image
                      src={f.photo}
                      alt={f.name}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      unoptimized={f.photo.startsWith("/api/")}
                      className="object-cover"
                    />
                  </div>
                )}
                <h3 className="title">{f.name}</h3>
                <p className="mt-1 text-[15px] text-[var(--fg-subtle)]">{f.role}</p>
                <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{f.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-tone="dark" className="relative overflow-hidden py-24 sm:py-32">
        <div className="container-x">
          <WordsReveal text={about.valuesTitle} className="display-lg max-w-[20ch] text-[var(--fg)]" />
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {about.values.map((v, i) => (
              <Reveal key={v.id} delay={i * 0.08}>
                <div>
                  <h3 className="title text-[var(--fg)]">{v.title}</h3>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Cta title={home.ctaTitle} body={home.ctaBody} />
    </>
  );
}
