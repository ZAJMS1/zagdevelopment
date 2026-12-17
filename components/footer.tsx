"use client";

import Link from "next/link";
import { useId } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { InstagramLink } from "@/components/instagram-link";
import { NAV } from "@/components/navbar";
import type { SiteInfo } from "@/lib/content/types";

export function Footer({ site }: { site: SiteInfo }) {
  const pathname = usePathname();
  const id = useId();
  if (pathname.startsWith("/configuration")) return null;

  return (
    <footer data-tone="dark" className="relative overflow-hidden border-t border-[var(--line)]">
      <div className="container-x pt-16 pb-10 sm:pt-20 sm:pb-14">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[15px] leading-relaxed text-[var(--fg-muted)]">{site.metaDescription}</p>
            <div className="mt-3"><InstagramLink /></div>
          </div>

          <div>
            <h2 className="text-[15px] font-semibold text-[var(--fg)]">Explore the site</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[15px] font-semibold text-[var(--fg)]">Get in touch with us</h2>
            <ul className="mt-5 space-y-3 text-[15px] text-[var(--fg-muted)]">
              <li>
                <a href={`mailto:${site.email}`} className="transition-colors hover:text-[var(--fg)]">
                  {site.email}
                </a>
              </li>
              <li>{site.location}</li>
              <li>{site.hoursShort}</li>
            </ul>
          </div>
        </div>
      </div>

      <svg aria-hidden className="footer-signature" viewBox="0 0 900 200" fill="none">
        <defs>
          <linearGradient id={id + "-ink"} x2="0" y2="1">
            <stop stopColor="#9ad8ff" stopOpacity=".75" />
            <stop offset="1" stopColor="#377ce5" stopOpacity=".12" />
          </linearGradient>
          <path id={id} fillRule="evenodd" d="
            M30 4H292V48L130 143H288V188H26V144L188 49H30Z
            M300 188L403 4H487L590 188H518L502 157H386L370 188Z
            M407 116H481L444 45Z
            M873 65H802C796 51 775 44 739 44C686 44 662 61 662 96
            S687 148 739 148C775 148 798 141 805 122H730V85H874V188H825L818 166
            C800 183 767 192 723 192C637 192 592 159 592 96
            S644 0 739 0C819 0 865 22 873 65Z" />
        </defs>
        <g stroke={`url(#${id}-ink)`} strokeWidth=".85">
          {Array.from({ length: 9 }, (_, i) => (
            <use key={i} href={`#${id}`} x={-i * 2.5} y={i * 3.5} opacity={1 - i / 10} />
          ))}
        </g>
      </svg>

      <div className="border-t border-[var(--line)]">
        <div className="container-x flex flex-col gap-2 py-6 text-[13px] text-[var(--fg-subtle)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <nav aria-label="Legal" className="flex gap-6">
            <Link href="/privacy" className="transition-colors hover:text-[var(--fg)]">
              Privacy policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[var(--fg)]">
              Terms of service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
