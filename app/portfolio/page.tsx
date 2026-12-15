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
    <div className="overflow-hidden rounded-xl sm:rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_60px_-40px_rgb(11_42_71/0.45)]">
      <div className="flex h-8 items-center sm:h-10 justify-center bg-[var(--surface-2)] px-4">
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
            className="project-shot object-cover object-top"
          />
        )}
      </div>
    </div>
  );
}

/** A flat phone outline showing the site's first screen on mobile. */
function PhoneFrame({ src, name }: { src: string; name: string }) {
  return (
    <div className="rounded-[17%/8%] bg-[var(--color-navy)] p-[3%] shadow-[0_30px_60px_-40px_rgb(11_42_71/0.6)]">
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[15%/7%] bg-[var(--surface-2)]">
        {src && (
          <Image
            src={src}
            alt={`The ${name} website on a phone`}
            fill
            sizes="260px"
            unoptimized={src.startsWith("/api/")}
            className="project-shot object-cover object-top"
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
      <PageHero title={work.title} intro={work.intro}>
        <nav aria-label="Jump to a project" className="mt-7 flex flex-wrap gap-x-7 gap-y-2">
          {projects.map((project) => (
            <a key={project.id} href={`#${project.id}`} className="flex min-h-11 items-center text-[15px] font-medium text-[var(--brand)] underline decoration-current/40 underline-offset-4 hover:text-[var(--fg)]">
              {project.name}
            </a>
          ))}
        </nav>
      </PageHero>

      {projects.map((project, i) => (
        <section
          key={project.id}
          id={project.id}
          data-tone="light"
          className={`py-14 sm:py-20 ${i % 2 === 0 ? "bg-[var(--surface)]" : ""}`}
        >
          <div className="container-x">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <h2 className="display-lg">{project.name}</h2>
                <p className="mt-3 text-[17px] text-[var(--fg-subtle)]">
                  {[project.category, project.location].filter(Boolean).join(" in ")}
                </p>
              </div>
              {project.url && (
                <ButtonLink href={project.url} external>
                  Visit the live site<span className="sr-only"> for {project.name}</span>
                </ButtonLink>
              )}
            </div>

            <div className="relative mt-10 grid items-end gap-8 max-md:pb-8 max-md:pr-[12%] md:grid-cols-[minmax(0,1fr)_23%] lg:gap-12">
              <BrowserFrame src={project.desktopImage} url={project.url} name={project.name} />
              <div className="max-md:absolute max-md:bottom-0 max-md:right-0 max-md:w-[24%]">
                <PhoneFrame src={project.mobileImage} name={project.name} />
              </div>
            </div>

            <div className="mt-14 grid gap-12 sm:mt-20 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
              <div>
                <p className="text-[clamp(1.25rem,1.9vw,1.6rem)] font-medium leading-[1.4] tracking-[-0.012em]">
                  {project.summary}
                </p>
                <p className="mt-6 text-[16.5px] leading-relaxed text-[var(--fg-muted)]">{project.description}</p>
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
