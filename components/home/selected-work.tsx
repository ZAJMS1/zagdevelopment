"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { ProjectFrame } from "@/components/project-frame";
import { ButtonLink } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import type { Project } from "@/lib/content/types";

export function SelectedWork({ projects }: { projects: Project[] }) {
  const id = useId();
  const reduce = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [mobile, setMobile] = useState(false);
  const project = projects[index] ?? projects[0];
  const phone = !project.desktopImage || (mobile && !!project.mobileImage);

  return (
    <section id="selected-work" data-tone="light" aria-labelledby={id} className="work-section">
      <div className="studio-width work-layout">
        <div>
          <h2 id={id} className="display-lg">Selected work</h2>
          <fieldset className="work-list">
            <legend className="sr-only">Choose a website to preview</legend>
            {projects.map((item, i) => (
              <label key={item.id} className="work-option">
                <input type="radio" name={id} className="sr-only" checked={item === project} onChange={() => setIndex(i)} />
                <span aria-hidden className="hidden font-mono text-sm lg:inline">{String(i + 1).padStart(2, "0")}</span>
                <span>{item.name}</span>
                <span aria-hidden className="work-dot" />
              </label>
            ))}
          </fieldset>
        </div>

        <div className="work-stage">
          <div className="work-screen">
            <motion.div
              key={`${project.id}-${phone}`}
              initial={reduce ? false : { y: 18, scale: 0.965 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "80px" }}
              transition={{ duration: reduce ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
              className={phone ? "work-phone" : "w-full"}
            >
              <ProjectFrame project={project} phone={phone} sizes={phone ? "260px" : "(min-width: 1024px) 720px, 100vw"} />
            </motion.div>
          </div>

          {project.desktopImage && project.mobileImage && (
            <fieldset className="device-switch">
              <legend className="sr-only">Preview size</legend>
              {[false, true].map(isPhone => (
                <label key={isPhone ? "mobile" : "desktop"}>
                  <input type="radio" name={id + "-device"} className="sr-only" checked={phone === isPhone} onChange={() => setMobile(isPhone)} />
                  {phone === isPhone && (
                    <motion.span
                      layoutId={id + "-pill"}
                      className="absolute inset-0 -z-10 rounded-full bg-navy"
                      transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.28, bounce: 0.08 }}
                    />
                  )}
                  <svg aria-hidden viewBox="0 0 20 20" className="size-4 fill-none stroke-current stroke-[1.6]">
                    {isPhone ? <rect x="5" y="1.5" width="10" height="17" rx="2.4" /> : (
                      <><rect x="1.5" y="3" width="17" height="11" rx="1.8" /><path d="M10 14v3m-4 0h8" /></>
                    )}
                  </svg>
                  {isPhone ? "Mobile" : "Desktop"}
                </label>
              ))}
            </fieldset>
          )}
        </div>

        <div className="work-info">
          <div aria-live="polite" aria-atomic="true">
            <span className="sr-only">{project.name}</span>
            <p className="text-sm font-medium text-[var(--fg-subtle)]">{[project.location, project.year].filter(Boolean).join(" · ")}</p>
            {/* Reserve the tallest summary so the project controls stay put. */}
            <div className="mt-3 grid max-w-[44ch] leading-relaxed">
              {projects.map(item => (
                <p key={item.id} className="col-start-1 row-start-1" style={{ visibility: item === project ? "visible" : "hidden" }}>
                  {item.summary}
                </p>
              ))}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <ButtonLink href={`/portfolio#${project.id}`} size="sm" className="bg-navy text-snow hover:bg-blue">
              View project<span className="sr-only"> for {project.name}</span>
            </ButtonLink>
            {project.url && (
              <ButtonLink external href={project.url} size="sm" variant="ghost" className="gap-1.5 px-0">
                Visit site<span className="sr-only"> for {project.name}</span>
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
