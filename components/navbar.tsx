"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/logo";
import { InstagramLink } from "@/components/instagram-link";
import { ButtonLink } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/components/use-reduced-motion";
import { cn } from "@/lib/cn";

export const NAV = [
  { href: "/portfolio", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/process", label: "Process" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export function Navbar({ availability }: { availability: string }) {
  const reduce = usePrefersReducedMotion();
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setHighlight(null);
  }

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    };
    const background = document.querySelectorAll<HTMLElement>("main, footer");
    background.forEach((el) => { el.inert = true; });
    document.documentElement.style.overflow = "hidden";
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    return () => {
      background.forEach((el) => { el.inert = false; });
      document.documentElement.style.overflow = "";
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  if (pathname.startsWith("/configuration")) return null;

  return (
    <>
      <header data-tone="dark" className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open || pathname !== "/" ? "bg-[var(--bg)] lg:bg-[var(--bg)]/95 lg:backdrop-blur-lg" : "bg-transparent",
      )}>
        <div className="studio-width relative">
          <span aria-hidden className="nav-progress" />
          <div className={cn(
            "flex items-center justify-between gap-3 border-b border-white/12 transition-[padding] duration-300 lg:grid lg:grid-cols-[1fr_auto_1fr]",
            scrolled ? "py-2" : "py-3 sm:py-5",
          )}>
            <Logo className="justify-self-start" />
            <nav aria-label="Main" className="hidden items-center gap-9 lg:flex"
              onPointerLeave={() => setHighlight(null)} onBlur={() => setHighlight(null)}>
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onPointerEnter={() => setHighlight(item.href)}
                    onFocus={() => setHighlight(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-11 items-center text-[15px] font-medium transition-colors hover:text-ice",
                      active && "text-ice",
                    )}
                  >
                    {item.label}
                    {(highlight ? highlight === item.href : active) && (
                      <motion.span aria-hidden layoutId="nav-indicator" className="absolute inset-x-0 bottom-1 h-0.5 rounded-full bg-ice"
                        transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.32, bounce: 0.06 }} />
                    )}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-2 justify-self-end">
              <InstagramLink variant="icon" />
              <ButtonLink href="/contact" variant="secondary" size="sm" className="border-white/30 bg-transparent max-sm:gap-2 max-sm:px-3 max-sm:text-[13px] max-[360px]:hidden hover:border-[var(--brand)] hover:text-[var(--brand)]">
                Start a project
              </ButtonLink>
              <button
                ref={toggle}
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="relative flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg)] lg:hidden"
              >
                {[-1, 1].map(side => (
                  <motion.span key={side} aria-hidden initial={false}
                    className="absolute h-[1.5px] w-5 rounded bg-current"
                    animate={{ y: open ? 0 : side * 4, rotate: open ? side * -45 : 0 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0.09 }}
                  />
                ))}
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-lenis-prevent
            data-tone="dark"
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto px-6 pb-8 pt-24 lg:hidden"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={reduce ? false : { y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.45, ease: EASE, delay: 0.05 + i * 0.035 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block border-b border-[var(--line)] py-[1.4svh] text-[clamp(1.5rem,4svh,2rem)] font-[600] tracking-[-0.03em] [font-stretch:112%]",
                      pathname === item.href ? "text-[var(--brand)]" : "text-[var(--fg)]",
                    )}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col items-start gap-3 pt-6 text-sm text-[var(--fg-muted)]"
            >
              <InstagramLink />
              {availability}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
