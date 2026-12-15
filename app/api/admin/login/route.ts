import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  checkPasscode,
  configurationError,
  createSession,
  sessionCookieOptions,
} from "@/lib/admin/auth";
import { clientIp, kv, opaqueKey } from "@/lib/kv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Five tries per IP in a 15-minute window, then a 15-minute lockout counted
 * from the last failed try.
 *
 * Every attempt is counted before the passcode is checked, and the counter
 * lives in Redis, so firing guesses in parallel or across function instances
 * does not get around it. A correct passcode clears the counter.
 */
const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 15 * 60;
const LOCKOUT_SECONDS = 15 * 60;

function lockedOut(retryAfter: number) {
  const minutes = Math.max(1, Math.ceil(retryAfter / 60));
  return NextResponse.json(
    {
      error: `Too many wrong tries. The editor is locked for ${minutes} more minute${minutes === 1 ? "" : "s"}.`,
    },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

export async function POST(request: Request) {
  const setupError = configurationError();
  if (setupError) {
    return NextResponse.json({ error: setupError }, { status: 503 });
  }

  const store = kv();
  if (!store) return NextResponse.json({ error: "Sign-in unavailable." }, { status: 503 });
  const attemptsKey = `admin:login:${opaqueKey(clientIp(request))}`;
  let attempt: number;
  try {
    attempt = await store.incr(attemptsKey, WINDOW_SECONDS);
    if (attempt > MAX_ATTEMPTS) {
      return lockedOut((await store.ttl(attemptsKey)) || LOCKOUT_SECONDS);
    }
  } catch {
    console.error("Editor login refused, rate limit store unavailable.");
    return NextResponse.json(
      { error: "Sign-in is unavailable right now. Try again shortly." },
      { status: 503 }
    );
  }

  let passcode: unknown;
  try {
    passcode = (await request.json())?.passcode;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!(await checkPasscode(passcode))) {
    if (attempt === MAX_ATTEMPTS) {
      await store.expire(attemptsKey, LOCKOUT_SECONDS);
      return lockedOut(LOCKOUT_SECONDS);
    }
    const left = MAX_ATTEMPTS - attempt;
    return NextResponse.json(
      {
        error: `That password is not right. ${left} ${left === 1 ? "try" : "tries"} left before the editor locks for 15 minutes.`,
      },
      { status: 401 }
    );
  }

  await store.del(attemptsKey);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await createSession(), sessionCookieOptions());
  return response;
}
