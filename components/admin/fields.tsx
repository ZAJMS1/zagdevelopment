"use client";

import { useId, useRef, useState, useLayoutEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { FieldDef } from "./schema";

type Obj = Record<string, unknown>;

const input =
  "block w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:outline-none focus:ring-4 focus:ring-[var(--brand)]/12";

function Help({ children }: { children?: string }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[12.5px] leading-snug text-[var(--fg-subtle)]">{children}</p>;
}

function Row({ label, help, id, children }: { label: string; help?: string; id?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 px-5 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
      <label htmlFor={id} className="pt-2.5 text-[13.5px] font-semibold text-[var(--fg)]">
        {label}
      </label>
      <div className="min-w-0">
        {children}
        <Help>{help}</Help>
      </div>
    </div>
  );
}

/** A textarea that grows with its content. */
function AutoText({ value, onChange, id, placeholder }: { value: string; onChange: (v: string) => void; id?: string; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      rows={2}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(input, "resize-none leading-relaxed")}
    />
  );
}

function TextInput({ value, onChange, id, placeholder, multiline }: { value: string; onChange: (v: string) => void; id?: string; placeholder?: string; multiline?: boolean }) {
  return multiline ? (
    <AutoText id={id} value={value} onChange={onChange} placeholder={placeholder} />
  ) : (
    <input id={id} className={input} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  );
}

function IconButton({ label, onClick, disabled, children, danger }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg-subtle)] transition-colors hover:bg-[var(--color-paper-2)] disabled:opacity-30 disabled:hover:bg-transparent",
        danger ? "hover:text-[var(--accent-ink)]" : "hover:text-[var(--fg)]",
      )}
    >
      {children}
    </button>
  );
}

const Up = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
    <path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Down = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Trash = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
    <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
    <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--line)] px-3.5 py-2 text-[13.5px] font-semibold text-[var(--brand)] transition-colors hover:border-[var(--brand)] hover:bg-[var(--surface-2)]"
    >
      <Plus />
      Add {label.toLowerCase()}
    </button>
  );
}

function StringList({ value, onChange, itemLabel, multiline }: { value: string[]; onChange: (v: string[]) => void; itemLabel: string; multiline?: boolean }) {
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <TextInput value={item} multiline={multiline} placeholder={itemLabel} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
          </div>
          <div className="flex shrink-0 pt-1">
            <IconButton label="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>
              <Up />
            </IconButton>
            <IconButton label="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>
              <Down />
            </IconButton>
            <IconButton label={`Remove ${itemLabel.toLowerCase()}`} danger onClick={() => onChange(value.filter((_, j) => j !== i))}>
              <Trash />
            </IconButton>
          </div>
        </div>
      ))}
      <AddButton label={itemLabel} onClick={() => onChange([...value, ""])} />
    </div>
  );
}

function ImageInput({ value, onChange, id, previews }: { value: string; onChange: (v: string) => void; id?: string; previews: Map<string, string> }) {
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: boolean; error: string | null; note: string | null }>({ busy: false, error: null, note: null });
  const shown = previews.get(value) ?? value;

  async function upload(f: File) {
    setState({ busy: true, error: null, note: null });
    const body = new FormData();
    body.append("file", f);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; publishing?: boolean };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
      previews.set(data.url, URL.createObjectURL(f));
      onChange(data.url);
      setState({
        busy: false,
        error: null,
        note: data.publishing ? "Uploaded. Save your changes to publish it with the next deploy." : null,
      });
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : "Upload failed.", note: null });
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--color-paper-2)] sm:w-40">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-full w-full object-cover object-top" />
        ) : (
          <span className="flex h-full items-center justify-center text-[12px] text-[var(--fg-subtle)]">No image</span>
        )}
        {state.busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--brand)]/30 border-t-[var(--brand)]" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => file.current?.click()}
            disabled={state.busy}
            className="rounded-full bg-[var(--color-navy)] px-4 py-2 text-[13.5px] font-semibold text-[var(--fg)] transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {value ? "Replace image" : "Upload image"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-full px-3 py-2 text-[13.5px] font-semibold text-[var(--fg-muted)] hover:text-[var(--accent-ink)]"
            >
              Remove
            </button>
          )}
        </div>
        <input
          id={id}
          className={cn(input, "font-mono text-[12.5px]")}
          value={value}
          placeholder="/uploads/photo.jpg"
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
        {state.error && <p className="text-[12.5px] text-[var(--accent-ink)]">{state.error}</p>}
        {state.note && <p className="text-[12.5px] text-[var(--fg-subtle)]">{state.note}</p>}
      </div>
    </div>
  );
}

function ItemList({ def, value, onChange, previews }: { def: Extract<FieldDef, { kind: "items" }>; value: Obj[]; onChange: (v: Obj[]) => void; previews: Map<string, string> }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="space-y-2.5">
      {value.map((item, i) => {
        const title = String(item[def.titleKey] ?? "").trim() || `New ${def.itemLabel.toLowerCase()}`;
        const isOpen = open === i;
        return (
          <div key={i} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-1 pr-2">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--color-paper-2)] text-[11px] font-bold tabular-nums text-[var(--fg-muted)]">
                  {i + 1}
                </span>
                <span className="truncate text-[14.5px] font-semibold">{title}</span>
                <span className={cn("ml-auto shrink-0 text-[var(--fg-subtle)] transition-transform duration-300", isOpen && "rotate-180")}>
                  <Down />
                </span>
              </button>
              <IconButton label="Move up" disabled={i === 0} onClick={() => { onChange(move(value, i, i - 1)); setOpen(null); }}>
                <Up />
              </IconButton>
              <IconButton label="Move down" disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, i + 1)); setOpen(null); }}>
                <Down />
              </IconButton>
              <IconButton
                label={`Remove ${def.itemLabel.toLowerCase()}`}
                danger
                onClick={() => {
                  if (window.confirm(`Remove "${title}"? This takes effect when you save.`)) {
                    onChange(value.filter((_, j) => j !== i));
                    setOpen(null);
                  }
                }}
              >
                <Trash />
              </IconButton>
            </div>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-[var(--line)] border-t border-[var(--line)] bg-[var(--color-paper)]/60">
                    <Fields
                      fields={def.fields}
                      value={item}
                      onChange={(next) => onChange(value.map((x, j) => (j === i ? next : x)))}
                      previews={previews}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <AddButton
        label={def.itemLabel}
        onClick={() => {
          onChange([...value, { ...structuredClone(def.blank), id: `${def.itemLabel.toLowerCase()}-${Date.now().toString(36)}` }]);
          setOpen(value.length);
        }}
      />
    </div>
  );
}

export function Fields({ fields, value, onChange, previews }: { fields: FieldDef[]; value: Obj; onChange: (v: Obj) => void; previews: Map<string, string> }) {
  const base = useId();
  const set = (key: string) => (v: unknown) => onChange({ ...value, [key]: v });

  return (
    <>
      {fields.map((def, i) => {
        const id = `${base}-${i}`;
        switch (def.kind) {
          case "heading":
            return (
              <div key={i} className="bg-[var(--color-paper)] px-5 pb-3 pt-7 first:pt-5">
                <h3 className="eyebrow text-[var(--fg-muted)]">{def.label}</h3>
                <Help>{def.help}</Help>
              </div>
            );
          case "text":
            return (
              <Row key={i} id={id} label={def.label} help={def.help}>
                <TextInput id={id} value={String(value[def.key] ?? "")} onChange={set(def.key)} multiline={def.multiline} placeholder={def.placeholder} />
              </Row>
            );
          case "number":
            return (
              <Row key={i} id={id} label={def.label} help={def.help}>
                <div className="relative max-w-[200px]">
                  {def.prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--fg-subtle)]">{def.prefix}</span>}
                  <input
                    id={id}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    className={cn(input, def.prefix && "pl-7", "tabular-nums")}
                    value={String(value[def.key] ?? "")}
                    onChange={(e) => set(def.key)(e.target.value === "" ? "" : Number(e.target.value))}
                  />
                </div>
              </Row>
            );
          case "link": {
            const link = (value[def.key] ?? { label: "", href: "" }) as { label: string; href: string };
            return (
              <Row key={i} id={id} label={def.label} help={def.help}>
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr]">
                  <input id={id} className={input} placeholder="Button text" value={link.label} onChange={(e) => set(def.key)({ ...link, label: e.target.value })} />
                  <input className={cn(input, "font-mono text-[13px]")} placeholder="/contact" value={link.href} onChange={(e) => set(def.key)({ ...link, href: e.target.value })} />
                </div>
              </Row>
            );
          }
          case "image":
            return (
              <Row key={i} id={id} label={def.label} help={def.help}>
                <ImageInput id={id} value={String(value[def.key] ?? "")} onChange={set(def.key)} previews={previews} />
              </Row>
            );
          case "strings":
            return (
              <Row key={i} label={def.label} help={def.help}>
                <StringList value={(value[def.key] as string[]) ?? []} onChange={set(def.key)} itemLabel={def.itemLabel} multiline={def.multiline} />
              </Row>
            );
          case "items":
            return (
              <div key={i} className="px-5 py-5">
                <p className="text-[13.5px] font-semibold">{def.label}</p>
                <Help>{def.help}</Help>
                <div className="mt-3">
                  <ItemList def={def} value={(value[def.key] as Obj[]) ?? []} onChange={set(def.key)} previews={previews} />
                </div>
              </div>
            );
        }
      })}
    </>
  );
}
