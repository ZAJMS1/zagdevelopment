import "server-only";

import { clientIp, kv, localCounters, opaqueKey, type Kv } from "@/lib/kv";

const WINDOW_SECONDS = 60;
const MAX_PER_WINDOW = 5;

async function count(store: Kv, key: string) {
  const attempts = await store.incr(key, WINDOW_SECONDS);
  if (attempts <= MAX_PER_WINDOW) return { ok: true } as const;
  return { ok: false, retryAfter: (await store.ttl(key)) || WINDOW_SECONDS } as const;
}

/** The public forms keep a per-instance limit if shared storage is unavailable.
 * The editor deliberately has no such fallback on Vercel. */
export async function checkRateLimit(request: Request, scope: "contact" | "checkout") {
  const identifier = opaqueKey(`${scope}:${clientIp(request)}`);
  const key = `limit:${scope}:${identifier}`;
  try {
    const store = kv();
    if (store) return await count(store, key);
  } catch {
    console.error("Shared form counter unavailable. Using the local limit.");
  }
  return count(localCounters, key);
}
