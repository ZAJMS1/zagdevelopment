import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProjectFrame } from "@/components/project-frame";
import { ButtonLink } from "@/components/ui/button";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our work",
  description: "Websites ZAG Development has designed and built for local businesses, including 9 Lives Tavern and Ichiban Buffet.",
};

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

            <div className="mt-10 flex items-end justify-center gap-[4%]">
              {project.desktopImage && (
                <div className="min-w-0 flex-1">
                  <ProjectFrame project={project} sizes="(min-width: 1024px) 860px, 75vw" />
                </div>
              )}
              {project.mobileImage && (
                <div className={project.desktopImage ? "w-[23%]" : "w-64"}>
                  <ProjectFrame project={project} phone sizes="260px" />
                </div>
              )}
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
