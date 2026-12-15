import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { kv, opaqueKey } from "@/lib/kv";
import { parsePasscodeHash, verifyPasscode } from "./passcode";

export const SESSION_COOKIE = "zag_admin";
export const SESSION_MAX_AGE = 60 * 60 * 12;

/**
 * There is no default passcode, in development or anywhere else. The repo is
 * on GitHub, so a shipped default would be a published password. Without a
 * valid `ADMIN_PASSCODE_HASH` the editor refuses every sign-in.
 *
 * The passcode is changed by replacing that environment variable on Vercel
 * (see SECURITY.md), never by editing code.
 */
function passcodeHash(): string {
  const hash = process.env.ADMIN_PASSCODE_HASH;
  if (!hash) {
    throw new Error(
      "ADMIN_PASSCODE_HASH is missing, so the editor is locked. Generate one with `npm run hash-passcode`.",
    );
  }
  if (!parsePasscodeHash(hash)) {
    throw new Error(
      "ADMIN_PASSCODE_HASH is malformed, so the editor is locked. Generate one with `npm run hash-passcode`.",
    );
  }
  return hash;
}

/** Keep deployment details out of unauthenticated responses. */
export function configurationError(): string | null {
  const unavailable = "Editor sign-in is unavailable. Please contact the site administrator.";
  try {
    passcodeHash();
    return kv() ? null : unavailable;
  } catch {
    return unavailable;
  }
}

export async function checkPasscode(input: unknown): Promise<boolean> {
  if (typeof input !== "string" || input.length === 0 || input.length > 256) return false;
  try {
    return await verifyPasscode(input, passcodeHash());
  } catch {
    return false;
  }
}

const sessionKey = (token: string) => `admin:session:${opaqueKey(token)}`;

/** Starts a session and returns the token for the cookie. */
export async function createSession(): Promise<string> {
  const store = kv();
  if (!store) throw new Error("No session store is configured.");
  const token = randomBytes(32).toString("base64url");
  await store.set(sessionKey(token), "1", SESSION_MAX_AGE);
  return token;
}

export async function endSession(token: string | undefined): Promise<void> {
  const store = kv();
  if (!token || !store) return;
  await store.del(sessionKey(token));
}

async function sessionIsValid(token: string | undefined): Promise<boolean> {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const store = kv();
  if (!store) return false;
  try {
    return (await store.get(sessionKey(token))) !== null;
  } catch {
    console.error("Could not read editor session.");
    return false;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  return sessionIsValid(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    // Browsers keep Secure cookies on http://localhost, so this holds in dev too.
    secure: true,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}
