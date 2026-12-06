"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/lib/content/types";

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <ul className="border-t border-[var(--line)]">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <li key={item.id} className="border-b border-[var(--line)]">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-[18px] font-semibold tracking-[-0.01em] transition-colors hover:text-[var(--brand)]"
              >
                {item.question}
                <span aria-hidden className="relative h-4 w-4 shrink-0">
                  <span className="absolute left-0 top-1/2 h-[2px] w-4 -translate-y-1/2 rounded bg-current" />
                  <span
                    className="absolute left-1/2 top-0 h-4 w-[2px] -translate-x-1/2 rounded bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]"
                    style={{ transform: `translateX(-50%) rotate(${isOpen ? 90 : 0}deg)` }}
                  />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[64ch] pb-7 text-[16px] leading-relaxed text-[var(--fg-muted)]">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
