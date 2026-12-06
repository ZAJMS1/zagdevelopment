"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";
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
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (pathname.startsWith("/configuration")) return null;

  return (
    <>
      <header data-tone="dark" className="pointer-events-none fixed inset-x-0 top-0 z-50 !bg-transparent ![background-image:none]">
        <div className="container-x pt-3 sm:pt-4">
          <div
            className={cn(
              "pointer-events-auto flex h-[60px] items-center justify-between gap-4 rounded-full pl-5 pr-2 transition-[background-color,box-shadow,border-color] duration-500",
              "border backdrop-blur-xl backdrop-saturate-150",
              scrolled || open
                ? "border-white/[0.08] bg-[rgb(11_42_71/0.9)] shadow-[0_10px_40px_-12px_rgb(0_0_0/0.6)]"
                : "border-transparent bg-[rgb(11_42_71/0.9)]",
            )}
          >
            <Logo />

            <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors duration-300",
                      active ? "text-[var(--fg)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.09]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {availability && (
                <span className="hidden pr-2 text-[12.5px] text-[var(--fg-muted)] xl:inline">
                  {availability}
                </span>
              )}
              <ButtonLink href="/contact" size="sm" className="hidden sm:inline-flex">
                Start a project
              </ButtonLink>
              <button
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="relative flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg)] lg:hidden"
              >
                <span
                  className={cn(
                    "absolute h-[1.5px] w-[18px] rounded bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    open ? "rotate-45" : "-translate-y-[4px]",
                  )}
                />
                <span
                  className={cn(
                    "absolute h-[1.5px] w-[18px] rounded bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    open ? "-rotate-45" : "translate-y-[4px]",
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            data-tone="dark"
            className="fixed inset-0 z-40 flex flex-col justify-between px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.12 + i * 0.05 }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "block border-b border-[var(--line)] py-4 text-[2rem] font-[760] tracking-[-0.03em] [font-stretch:112%]",
                      pathname === item.href ? "text-[var(--brand)]" : "text-[var(--fg)]",
                    )}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm text-[var(--fg-muted)]"
            >
              {availability}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
