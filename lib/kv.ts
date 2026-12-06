import "server-only";

import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";

/**
 * Short-lived shared state: editor sessions and rate-limit counters.
 *
 * Serverless functions scale out, so anything kept in module memory is per
 * instance - a session created on one instance would not exist on the next,
 * and a rate limit would only apply to whichever instance a guess landed on.
 * The deployed site uses the same Upstash Redis database as the analytics
 * store. Running locally without Redis falls back to an in-process map, which
 * is never used on Vercel.
 */
export interface Kv {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  /** Increments a counter, starting its expiry when the key is new. */
  incr(key: string, ttlSeconds: number): Promise<number>;
  expire(key: string, ttlSeconds: number): Promise<void>;
  /** Seconds left before the key expires, or 0 when it has none. */
  ttl(key: string): Promise<number>;
}

function redisUrl(): string | undefined {
  return process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
}

function redisToken(): string | undefined {
  return process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
}

function keyPrefix(): string {
  if (process.env.VERCEL_ENV === "preview") return "zag:preview";
  if (process.env.VERCEL_ENV === "production") return "zag";
  return "zag:dev";
}

function redisKv(url: string, token: string): Kv {
  const redis = new Redis({ url, token });
  const k = (key: string) => `${keyPrefix()}:${key}`;
  return {
    async get(key) {
      const value = await redis.get<string>(k(key));
      return value == null ? null : String(value);
    },
    async set(key, value, ttlSeconds) {
      await redis.set(k(key), value, { ex: ttlSeconds });
    },
    async del(key) {
      await redis.del(k(key));
    },
    async incr(key, ttlSeconds) {
      const count = await redis.incr(k(key));
      if (count === 1) await redis.expire(k(key), ttlSeconds);
      return count;
    },
    async expire(key, ttlSeconds) {
      await redis.expire(k(key), ttlSeconds);
    },
    async ttl(key) {
      return Math.max(0, await redis.ttl(k(key)));
    },
  };
}

// On globalThis because `next dev` compiles each route separately, and a
// module-level map would give the login route and the save route different
// copies.
const memoryHolder = globalThis as typeof globalThis & {
  __zagKv?: Map<string, { value: string; expiresAt: number }>;
};
const memory = (memoryHolder.__zagKv ??= new Map());

function memoryKv(): Kv {
  const live = (key: string) => {
    const entry = memory.get(key);
    if (!entry) return null;
    if (Date.now() >= entry.expiresAt) {
      memory.delete(key);
      return null;
    }
    return entry;
  };
  return {
    async get(key) {
      return live(key)?.value ?? null;
    },
    async set(key, value, ttlSeconds) {
      memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    },
    async del(key) {
      memory.delete(key);
    },
    async incr(key, ttlSeconds) {
      const entry = live(key);
      if (!entry) {
        memory.set(key, { value: "1", expiresAt: Date.now() + ttlSeconds * 1000 });
        return 1;
      }
      entry.value = String(Number(entry.value) + 1);
      return Number(entry.value);
    },
    async expire(key, ttlSeconds) {
      const entry = live(key);
      if (entry) entry.expiresAt = Date.now() + ttlSeconds * 1000;
    },
    async ttl(key) {
      const entry = live(key);
      return entry ? Math.ceil((entry.expiresAt - Date.now()) / 1000) : 0;
    },
  };
}

/**
 * The shared store, or `null` on a Vercel deployment with no Redis configured.
 * Callers decide what that means: the editor refuses to sign anyone in, the
 * analytics collector skips its rate limit.
 */
export function kv(): Kv | null {
  const url = redisUrl();
  const token = redisToken();
  if (url && token) return redisKv(url, token);
  // One `next dev` or `next start` process can share a map; Vercel's many
  // short-lived instances cannot.
  if (process.env.VERCEL === "1") return null;
  return memoryKv();
}

/**
 * A keyed hash for putting a client IP (or a session id) into a store key
 * without storing the value itself. Keyed with the store's own credential, so
 * reversing an IPv4 hash by brute force needs a secret that is not in the
 * store.
 */
export function opaqueKey(value: string): string {
  return createHmac("sha256", redisToken() ?? "zag-local")
    .update(value)
    .digest("base64url")
    .slice(0, 32);
}

/** The visitor's IP as Vercel reports it. Vercel overwrites these headers, so they cannot be spoofed there. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
