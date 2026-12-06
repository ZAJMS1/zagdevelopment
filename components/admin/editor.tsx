"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ZagMark } from "@/components/zag-mark";
import { cn } from "@/lib/cn";
import type { SiteContent, StorageStatus } from "@/lib/content/types";
import { Fields } from "./fields";
import { SECTIONS } from "./schema";
import { priceProblem } from "@/lib/content/sanitize";

type Obj = Record<string, unknown>;
type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; publishing: boolean }
  | { kind: "error"; message: string };

export function Editor({
  initialContent,
  defaults,
  storage,
}: {
  initialContent: SiteContent;
  defaults: SiteContent;
  storage: StorageStatus;
}) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [saved, setSaved] = useState(() => JSON.stringify(initialContent));
  const [active, setActive] = useState<keyof SiteContent>(SECTIONS[0].key);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [previews] = useState(() => new Map<string, string>());
  const main = useRef<HTMLDivElement>(null);

  const dirty = useMemo(() => JSON.stringify(content) !== saved, [content, saved]);
  const changedSections = useMemo(() => {
    const before = JSON.parse(saved) as SiteContent;
    return new Set(SECTIONS.filter((s) => JSON.stringify(before[s.key]) !== JSON.stringify(content[s.key])).map((s) => s.key));
  }, [content, saved]);

  const section = SECTIONS.find((s) => s.key === active)!;
  const invalid = useMemo(() => priceProblem(content), [content]);

  const doSave = useCallback(async () => {
    if (!storage.writable || save.kind === "saving" || invalid) return;
    setSave({ kind: "saving" });
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await res.json().catch(() => ({}))) as { content?: SiteContent; error?: string; publishing?: boolean };
      if (res.status === 401) throw new Error("Your session ended. Reload the page and sign in again. Your edits are still on screen.");
      if (!res.ok || !data.content) throw new Error(data.error ?? "Could not save. Please try again.");
      setContent(data.content);
      setSaved(JSON.stringify(data.content));
      setSave({ kind: "saved", publishing: Boolean(data.publishing) });
    } catch (e) {
      setSave({ kind: "error", message: e instanceof Error ? e.message : "Could not save." });
    }
  }, [content, storage.writable, save.kind, invalid]);

  // Cmd/Ctrl + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) void doSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, doSave]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  useEffect(() => {
    if (save.kind !== "saved") return;
    const t = setTimeout(() => setSave({ kind: "idle" }), 6000);
    return () => clearTimeout(t);
  }, [save]);

  async function signOut() {
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  }

  function pick(key: keyof SiteContent) {
    setActive(key);
    setMenuOpen(false);
    main.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }

  function resetSection() {
    if (!window.confirm(`Put "${section.label}" back to the original text? This takes effect when you save.`)) return;
    setContent((c) => ({ ...c, [active]: structuredClone(defaults[active]) }));
  }

  return (
    <div data-tone="light" className="min-h-screen bg-[var(--color-paper)]">
      {/* Top bar */}
      <header data-tone="dark" className="sticky top-0 z-30 border-b border-[var(--line)]">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg)] lg:hidden"
            aria-label="Sections"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
              <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <div className="flex items-center gap-2.5">
            <ZagMark className="h-4 w-auto" />
            <span className="text-[15px] font-[800] tracking-[-0.01em] text-[var(--fg)] [font-stretch:120%]">ZAG</span>
            <span className="hidden text-[13px] text-[var(--fg-subtle)] sm:inline">Site editor</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <AnimatePresence mode="wait">
              <motion.span
                key={save.kind === "error" ? "error" : save.kind === "saving" ? "saving" : save.kind === "saved" ? "saved" : dirty ? "dirty" : "clean"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="hidden items-center gap-2 text-[13px] text-[var(--fg-muted)] md:inline-flex"
              >
                {save.kind === "saving" ? (
                  "Saving"
                ) : save.kind === "saved" ? (
                  save.publishing ? "Saved. The live site updates in about a minute." : "Saved"
                ) : dirty ? (
                  "Unsaved changes"
                ) : (
                  "Everything is saved"
                )}
              </motion.span>
            </AnimatePresence>
            {section.page && (
              <a
                href={section.page}
                target="_blank"
                rel="noreferrer"
                className="hidden rounded-full px-4 py-2 text-[13.5px] font-semibold text-[var(--fg)]/80 transition-colors hover:text-[var(--fg)] sm:inline-flex"
              >
                View page
              </a>
            )}
            <button
              type="button"
              onClick={() => void doSave()}
              disabled={!dirty || !storage.writable || save.kind === "saving" || Boolean(invalid)}
              className="h-11 rounded-full bg-[var(--color-copper)] px-5 text-[14px] font-semibold text-[var(--color-navy)] transition-[background-color,opacity] hover:bg-[#f47a38] disabled:opacity-40"
            >
              {save.kind === "saving" ? "Saving" : storage.publishesViaDeploy ? "Save and publish" : "Save"}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {save.kind === "error" && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden bg-[var(--color-copper)] text-[var(--color-navy)]"
            role="alert"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-3 text-[14px]">
              {save.message}
              <button type="button" className="font-semibold underline" onClick={() => setSave({ kind: "idle" })}>
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {invalid && (
        <div role="alert" className="bg-[var(--color-copper)]/12 px-6 py-3 text-[14px] text-[var(--fg)]">
          Fix the prices before saving. {invalid}
        </div>
      )}

      {!storage.writable && (
        <div className="bg-[var(--color-copper)]/12 px-6 py-3 text-[14px] text-[var(--fg)]">
          Saving is turned off. {storage.error}
        </div>
      )}

      <div className="mx-auto flex max-w-[1240px]">
        {/* Sidebar */}
        <nav
          aria-label="Sections"
          className={cn(
            "fixed inset-y-16 left-0 z-20 w-[272px] shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--color-paper)] p-4 transition-transform duration-500 ease-[var(--ease-out-expo)] lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0",
            menuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
          )}
        >
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => pick(s.key)}
                  className={cn(
                    "relative flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[14.5px] font-medium transition-colors",
                    active === s.key ? "text-[var(--fg)]" : "text-[var(--fg-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--fg)]",
                  )}
                >
                  {active === s.key && (
                    <motion.span layoutId="editor-active" className="absolute inset-0 -z-0 rounded-xl bg-[var(--color-navy)]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                  )}
                  <span className="relative">{s.label}</span>
                  {changedSections.has(s.key) && <span className="relative h-1.5 w-1.5 rounded-full bg-[var(--color-copper)]" aria-label="Edited" />}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              onClick={() => void signOut()}
              className="w-full rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--fg-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--fg)]"
            >
              Sign out
            </button>
            <p className="px-3.5 pt-2 text-[12px] leading-relaxed text-[var(--fg-subtle)]">
              {storage.mode === "github"
                ? "Saving commits to GitHub and the site redeploys on its own."
                : "Local mode. Saves go to content/site-content.json."}
            </p>
          </div>
        </nav>
        {menuOpen && <div className="fixed inset-0 z-10 bg-black/30 lg:hidden" onClick={() => setMenuOpen(false)} />}

        {/* Main */}
        <main ref={main} className="min-w-0 flex-1 px-4 pb-32 pt-8 sm:px-8 lg:pt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-[820px]"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-[2rem] font-[780] tracking-[-0.03em] [font-stretch:112%]">{section.label}</h1>
                  <p className="mt-1.5 text-[15px] text-[var(--fg-muted)]">{section.description}</p>
                </div>
                <button
                  type="button"
                  onClick={resetSection}
                  className="text-[13px] font-semibold text-[var(--fg-subtle)] hover:text-[var(--fg)]"
                >
                  Reset to original
                </button>
              </div>

              <div className="mt-8 divide-y divide-[var(--line)] overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)]">
                <Fields
                  fields={section.fields}
                  value={content[active] as unknown as Obj}
                  onChange={(next) => setContent((c) => ({ ...c, [active]: next }))}
                  previews={previews}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
