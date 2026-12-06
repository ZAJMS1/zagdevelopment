"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { NAV } from "@/components/navbar";
import type { SiteInfo } from "@/lib/content/types";

export function Footer({ site }: { site: SiteInfo }) {
  const pathname = usePathname();
  if (pathname.startsWith("/configuration")) return null;

  return (
    <footer data-tone="dark" className="relative overflow-hidden border-t border-[var(--line)]">
      <div className="container-x py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[15px] leading-relaxed text-[var(--fg-muted)]">{site.metaDescription}</p>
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

      {/* Oversized wordmark that sits on the bottom edge. */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <div className="container-x">
          <p className="translate-y-[18%] text-center text-[22vw] font-[900] leading-[0.8] tracking-[-0.06em] text-[var(--fg)]/[0.04] [font-stretch:125%] md:text-[19vw]">
            ZAG
          </p>
        </div>
      </div>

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
