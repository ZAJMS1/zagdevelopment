import { defaultContent } from "./defaults";
import type { SiteContent } from "./types";

/**
 * Turns anything (a saved file written by an older version, or a request body
 * from the editor) into a valid SiteContent.
 *
 * The shape is taken from the defaults, so every field the site knows about is
 * checked and anything else is dropped:
 *  - strings are kept as text and capped in length (they are only ever
 *    rendered as React text, never as HTML)
 *  - `href` and `url` fields go through safeUrl, which blocks javascript: and
 *    data: links
 *  - image fields must be site-relative paths, so content can't hotlink or
 *    point a page at another origin
 *  - numbers (prices) are clamped to whole dollars in a sane range, because
 *    checkout charges whatever is saved here
 */

type Raw = Record<string, unknown>;

const MAX_STRING = 4000;
const MAX_LIST = 40;

function isObject(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  // Strip control characters other than newlines and tabs.
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, MAX_STRING);
}

export function safeUrl(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
  // Site-relative paths, anchors and query strings, but not protocol-relative //host.
  if (/^[/#?]/.test(raw) && !raw.startsWith("//")) return raw;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(raw)) return `https://${raw}`;
  return "";
}

/** Images must live on this site: /work/..., /uploads/... or the dev upload route. */
export function safeImage(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  if (!/^\/(?!\/)[A-Za-z0-9._\-/]+$/.test(raw) || raw.includes("..")) return "";
  return /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(raw) ? raw : "";
}

function price(value: unknown, fallback: number): number {
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(50000, Math.max(1, parsed));
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function field(key: string, shape: unknown, value: unknown, inList: boolean): unknown {
  if (typeof shape === "number") return price(value, shape);
  if (typeof shape === "string") {
    // A brand new list item has no default text of its own.
    const fallback = inList ? "" : shape;
    if (key === "href" || key === "url") return value === undefined ? fallback : safeUrl(value);
    if (/image$|photo$/i.test(key)) return value === undefined ? fallback : safeImage(value);
    return text(value, fallback);
  }
  if (Array.isArray(shape)) {
    if (!Array.isArray(value)) return inList ? [] : shape;
    const template = shape[0];
    if (typeof template === "string" || template === undefined) {
      return value
        .filter((item): item is string => typeof item === "string")
        .slice(0, MAX_LIST)
        .map((item) => text(item, ""));
    }
    const seen = new Set<string>();
    return value
      .filter(isObject)
      .slice(0, MAX_LIST)
      .map((item, index) => {
        const cleaned = object(template, item, true) as Raw;
        let id = slug(String(cleaned.id ?? "")) || `item-${index + 1}`;
        while (seen.has(id)) id = `${id}-${index + 1}`;
        seen.add(id);
        return { ...cleaned, id };
      });
  }
  if (isObject(shape)) return object(shape, value, inList);
  return shape;
}

function object(shape: Raw, value: unknown, inList: boolean): Raw {
  const raw = isObject(value) ? value : {};
  const result: Raw = {};
  for (const key of Object.keys(shape)) {
    result[key] = field(key, shape[key], raw[key], inList);
  }
  return result;
}

/** Lowest prices a save will accept. Stripe charges these, so a blank field must never become $1. */
export const PRICE_FLOORS = { setup: 50, monthly: 5, deposit: 1 } as const;

/**
 * Why the prices in a save can't be accepted, or null when they're fine.
 * Prices are rejected rather than clamped: a field cleared by accident must
 * fail loudly instead of publishing a $1 checkout.
 */
export function priceProblem(value: unknown): string | null {
  const pricing = isObject(value) && isObject(value.pricing) ? value.pricing : null;
  if (!pricing) return null;
  const labels = { setup: "setup fee", monthly: "monthly price", deposit: "deposit" } as const;
  const nums: Partial<Record<keyof typeof labels, number>> = {};
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) {
    const raw = pricing[key];
    if (raw === undefined) continue;
    const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isInteger(n)) return `The ${labels[key]} must be a whole number of dollars.`;
    if (n < PRICE_FLOORS[key]) return `The ${labels[key]} must be at least $${PRICE_FLOORS[key]}.`;
    if (n > 50000) return `The ${labels[key]} can't be more than $50,000.`;
    nums[key] = n;
  }
  if (nums.deposit !== undefined && nums.setup !== undefined && nums.deposit > nums.setup) {
    return "The deposit can't be more than the setup fee.";
  }
  return null;
}

export function sanitizeContent(value: unknown): SiteContent {
  const content = object(defaultContent as unknown as Raw, value, false) as unknown as SiteContent;
  // A deposit larger than the setup fee would overcharge at checkout.
  if (content.pricing.deposit > content.pricing.setup) {
    content.pricing.deposit = content.pricing.setup;
  }
  return content;
}
