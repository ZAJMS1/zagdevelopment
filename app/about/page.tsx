import type { Metadata } from "next";
import Image from "next/image";
import { FounderMark } from "@/components/founder-mark";
import { InstagramLink } from "@/components/instagram-link";
import { WordsReveal } from "@/components/reveal";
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
      <section data-tone="dark" className="studio-intro">
        <div className="studio-width studio-split">
          <div>
            <WordsReveal as="h1" immediate text={about.title} className="studio-title" />
            <p className="lede mt-6 max-w-[44ch]">{about.intro}</p>
            <a href="#team" className="studio-jump">Meet the team</a>
          </div>
          <FounderMark founders={about.founders} />
        </div>
      </section>

      <section data-tone="light" className="bg-white py-16 sm:py-24 lg:py-32">
        <div className="container-x grid items-center gap-9 lg:grid-cols-2 lg:gap-20">
          <figure className="city-photo">
            <div className="relative aspect-[8/5] overflow-hidden rounded-xl bg-navy-2 lg:aspect-[5/4]">
              <Image
                src="/springfield.jpg" alt="A street looking toward downtown Springfield, Missouri"
                fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[var(--fg-subtle)]">
              <span>Downtown Springfield, Missouri</span>
              <a href="https://commons.wikimedia.org/wiki/File:Downtown_Springfield_Missouri.jpg" className="underline underline-offset-2">Photo by Paulisawoof</a>
            </figcaption>
          </figure>
          <div>
            <h2 className="display-md">Where we started</h2>
            {about.story.map((paragraph, i) => (
              <p key={i} className="mt-5 text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section data-tone="light" id="team" className="py-16 sm:py-24 lg:py-32">
        <div className="container-x">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <h2 className="display-lg max-w-[22ch]">{about.teamTitle}</h2>
            <InstagramLink variant="follow" />
          </div>
          <div className="mt-10 border-b border-[var(--line)] sm:mt-16">
            {about.founders.map(f => (
              <article key={f.id} className="founder-row">
                {f.photo ? (
                  <div className="relative aspect-square overflow-hidden rounded-full">
                    <Image src={f.photo} alt={f.name} fill sizes="120px" unoptimized={f.photo.startsWith("/api/")} className="object-cover" />
                  </div>
                ) : (
                  <div aria-hidden className="founder-initial">{f.name.charAt(0)}</div>
                )}
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{f.name}</h3>
                  <p className="mt-1 text-base text-blue">{f.role}</p>
                </div>
                <p className="text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">{f.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-tone="dark" className="py-20 sm:py-28">
        <div className="container-x">
          <h2 className="display-lg max-w-[20ch]">{about.valuesTitle}</h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {about.values.map(v => (
              <div key={v.id} className="studio-line">
                <h3 className="title">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-[var(--fg-muted)]">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Cta title={home.ctaTitle} body={home.ctaBody} />
    </>
  );
}
