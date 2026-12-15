"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Input, Textarea, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "loading" });

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus({
          kind: "error",
          message:
            data.error ??
            "Something went wrong on our end. Please try again in a moment.",
        });
        return;
      }

      setStatus({ kind: "success" });
      form.reset();
    } catch {
      setStatus({
        kind: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  if (status.kind === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="card flex min-h-[420px] flex-col items-center justify-center p-10 text-center"
      >
        <svg viewBox="0 0 52 52" className="h-14 w-14" aria-hidden>
          <motion.circle cx="26" cy="26" r="24" fill="none" stroke="var(--brand)" strokeWidth="2.5"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} />
          <motion.path d="M15 27l7 7 15-16" fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.6, ease: "easeOut" }} />
        </svg>
        <h3 className="display-md mt-7">Thanks, we got your message.</h3>
        <p className="mt-3 max-w-[38ch] text-[var(--fg-muted)]">We&apos;ll reply within one business day, usually sooner.</p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-8 text-[15px] font-semibold text-[var(--brand)] hover:underline"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form
      method="post"
      action="/api/contact"
      onSubmit={onSubmit}
      noValidate
      className="card space-y-5 p-6 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] sm:p-9"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Your name *</Label>
          <Input id="name" name="name" required autoComplete="name" placeholder="Jane Doe" />
        </div>
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="jane@business.com"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="business">Business name</Label>
          <Input
            id="business"
            name="business"
            autoComplete="organization"
            placeholder="Jane's Bakery"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="(417) 555-0123"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="budget">Rough budget (optional)</Label>
        <Select id="budget" name="budget" defaultValue="">
          <option value="">Not sure yet</option>
          <option value="< $750">Under $750, let&apos;s talk</option>
          <option value="$750 standard">$750 standard package</option>
          <option value="$1,000–$2,500">$1,000 to $2,500 (custom build)</option>
          <option value="$2,500+">$2,500+ (full custom)</option>
        </Select>
      </div>

      <div>
        <Label htmlFor="message">Tell us about your project *</Label>
        <Textarea
          id="message"
          name="message"
          required
          minLength={10}
          placeholder="What's the business, who are your customers, and what do you need a website to do? Even a few sentences is plenty to get started."
        />
      </div>

      {/* Honeypot - hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this field empty:
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <AnimatePresence>
        {status.kind === "error" && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="flex items-start gap-2.5 rounded-2xl bg-[var(--color-blue)]/12 p-4 text-[14.5px] text-[var(--fg)]">
              <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-ink)]" />
              {status.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-[13px] text-[var(--fg-subtle)]">
          We reply within one business day.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--fg)]">
            How we handle your details
          </Link>
          .
        </p>
        <Button
          type="submit"
          disabled={status.kind === "loading"}
          size="lg"
          className="min-w-[160px]"
        >
          {status.kind === "loading" ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-navy)]/30 border-t-[var(--color-navy)]" aria-hidden />
              Sending
            </>
          ) : (
            <>
              Send message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
