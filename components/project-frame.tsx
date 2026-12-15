"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Project } from "@/lib/content/types";
import { cn } from "@/lib/cn";

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Keep the page scroll free until someone explicitly opens a full screenshot. */
export function ProjectFrame({ project, phone = false, sizes }: {
  project: Project;
  phone?: boolean;
  sizes: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const src = phone ? project.mobileImage : project.desktopImage;
  if (!src) return null;
  const label = `${project.name} on ${phone ? "mobile" : "desktop"}`;

  return (
    <>
      <button
        type="button"
        aria-label={`View full screenshot of ${label}`}
        aria-haspopup="dialog"
        className={cn("project-frame group block w-full cursor-zoom-in", phone ? "phone-frame" : "browser-frame")}
        onClick={() => {
          setExpanded(true);
          dialog.current?.showModal();
        }}
      >
        {!phone && (
          <span className="browser-bar">
            <span className="truncate">{hostOf(project.url) || project.name}</span>
            <svg aria-hidden viewBox="0 0 20 20" className="absolute right-3 size-4 fill-none stroke-current stroke-[1.6] transition-transform group-hover:scale-110">
              <path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5" />
            </svg>
          </span>
        )}
        <span className="relative block overflow-hidden">
          <Image src={src} alt={label} fill sizes={sizes} unoptimized={src.startsWith("/api/")} className="object-cover object-top" />
        </span>
      </button>
      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label={label}
        className={cn("project-dialog", phone ? "max-w-[26rem]" : "max-w-[80rem]")}
        onClose={() => setExpanded(false)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <div className="flex items-center justify-between gap-3 bg-white py-1 pl-5 pr-2 text-sm font-medium">
          <span className="truncate">{label}</span>
          <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-paper" aria-label="Close preview" onClick={() => dialog.current?.close()}>
            <svg aria-hidden viewBox="0 0 20 20" className="size-5 stroke-current stroke-[1.6]"><path d="m3 3 14 14M17 3 3 17" /></svg>
          </button>
        </div>
        {expanded && (
          <div className="overflow-y-auto overscroll-contain" tabIndex={0} role="region" aria-label="Full screenshot">
            <Image src={src} alt={label} loading="eager" unoptimized width={phone ? 780 : 1440} height={0} className="h-auto w-full" />
          </div>
        )}
      </dialog>
    </>
  );
}
