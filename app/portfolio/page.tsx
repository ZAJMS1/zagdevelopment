import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our work",
  description: "Websites ZAG Development has designed and built for local businesses, including 9 Lives Tavern and Ichiban Buffet.",
};

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A flat browser window showing the first screen of the site. */
function BrowserFrame({ src, url, name }: { src: string; url?: string; name: string }) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_60px_-40px_rgb(11_42_71/0.45)]">
      <div className="flex h-10 items-center justify-center bg-[var(--surface-2)] px-4">
        {url && (
          <span className="truncate rounded-full bg-[var(--surface)] px-4 py-1 font-mono text-[12px] text-[var(--fg-muted)]">
            {hostOf(url)}
          </span>
        )}
      </div>
      <div className="relative aspect-[16/10] bg-[var(--surface-2)]">
        {src && (
          <Image
            src={src}
            alt={`The ${name} website on a computer`}
            fill
            sizes="(min-width: 1024px) 860px, 100vw"
            unoptimized={src.startsWith("/api/")}
            className="object-cover object-top"
          />
        )}
      </div>
    </div>
  );
}

/** A flat phone outline showing the site's first screen on mobile. */
function PhoneFrame({ src, name }: { src: string; name: string }) {
  return (
    <div className="rounded-[38px] bg-[var(--color-navy)] p-[7px] shadow-[0_30px_60px_-40px_rgb(11_42_71/0.6)]">
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[31px] bg-[var(--surface-2)]">
        {src && (
          <Image
            src={src}
            alt={`The ${name} website on a phone`}
            fill
            sizes="260px"
            unoptimized={src.startsWith("/api/")}
            className="object-cover object-top"
          />
        )}
      </div>
    </div>
  );
}

export default async function PortfolioPage() {
  const { work } = await getContent();
  const { projects } = work;

  return (
    <>
      <PageHero title={work.title} intro={work.intro} />

      {projects.map((project, i) => (
        <section
          key={project.id}
          id={project.id}
          data-tone="light"
          className={`scroll-mt-20 py-24 sm:py-32 ${i % 2 === 0 ? "bg-[var(--surface)]" : ""}`}
        >
          <div className="container-x">
            <h2 className="display-lg">{project.name}</h2>
            <p className="mt-3 text-[17px] text-[var(--fg-subtle)]">
              {[project.category, project.location].filter(Boolean).join(" in ")}
            </p>

            <div className="mt-12 grid items-end gap-8 sm:mt-16 md:grid-cols-[1fr_200px] lg:grid-cols-[1fr_240px] lg:gap-12">
              <BrowserFrame src={project.desktopImage} url={project.url} name={project.name} />
              <div className="mx-auto w-[58%] max-w-[240px] md:w-full">
                <PhoneFrame src={project.mobileImage} name={project.name} />
              </div>
            </div>

            <div className="mt-14 grid gap-12 sm:mt-20 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
              <div>
                <p className="text-[clamp(1.25rem,1.9vw,1.6rem)] font-medium leading-[1.4] tracking-[-0.012em]">
                  {project.summary}
                </p>
                <p className="mt-6 text-[16.5px] leading-relaxed text-[var(--fg-muted)]">{project.description}</p>
                {project.url && (
                  <ButtonLink href={project.url} external className="group mt-9 gap-2">
                    Visit the live site
                    {/* The one arrow on the site: it marks a link that leaves for the client's own website. */}
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    >
                      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="sr-only">(opens in a new tab)</span>
                  </ButtonLink>
                )}
              </div>

              <div>
                {project.year && (
                  <p className="text-[15px] text-[var(--fg-subtle)]">
                    Launched in <span className="font-medium text-[var(--fg)]">{project.year}</span>
                  </p>
                )}
                {project.highlights.length > 0 && (
                  <>
                    <h3 className="mt-6 text-[15px] font-semibold">What we built for them</h3>
                    <ul className="mt-3 space-y-2 text-[15.5px] text-[var(--fg-muted)]">
                      {project.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}

      <Cta title={work.ctaTitle} body={work.ctaBody} />
    </>
  );
}
