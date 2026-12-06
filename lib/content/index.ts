import "server-only";

import { cache } from "react";
import { loadContent } from "./store";
import type { SiteContent } from "./types";

/**
 * Swaps {setup}, {monthly} and {deposit} for the current prices, so copy that
 * mentions a price always matches what checkout charges.
 */
function fillPrices(content: SiteContent): SiteContent {
  const tokens: Record<string, string> = {
    setup: content.pricing.setup.toLocaleString("en-US"),
    monthly: content.pricing.monthly.toLocaleString("en-US"),
    deposit: content.pricing.deposit.toLocaleString("en-US"),
  };
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") {
      return value.replace(/\{(setup|monthly|deposit)\}/g, (_, key: string) => tokens[key]);
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    }
    return value;
  };
  return walk(content) as SiteContent;
}

/** Site content for public pages, with prices filled in. One read per request. */
export const getContent = cache(async (): Promise<SiteContent> => fillPrices(await loadContent()));

export type * from "./types";
