import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

/**
 * The editor passcode is stored only as a salted scrypt hash, in the
 * `ADMIN_PASSCODE_HASH` environment variable. Generate one with
 * `npm run hash-passcode`.
 *
 * Format: `scrypt:<N>:<r>:<p>:<salt>:<hash>`, salt and hash in base64url.
 * Colons rather than `$` because Next's env loader expands `$NAME`.
 */

export const MIN_PASSCODE_LENGTH = 16;

const PARAMS = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 32;

function derive(passcode: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(passcode, salt, KEY_LENGTH, { ...options, maxmem: 64 * 1024 * 1024 }, (error, key) =>
      error ? reject(error) : resolve(key)
    );
  });
}

export async function hashPasscode(
  passcode: string,
  { allowShort = false }: { allowShort?: boolean } = {}
): Promise<string> {
  if (!passcode) throw new Error("The passcode cannot be empty.");
  if (passcode.length < MIN_PASSCODE_LENGTH && !allowShort) {
    throw new Error(
      `The passcode must be at least ${MIN_PASSCODE_LENGTH} characters. Pass --allow-short to keep a shorter one anyway.`
    );
  }
  const salt = randomBytes(16);
  const key = await derive(passcode, salt, PARAMS);
  return ["scrypt", PARAMS.N, PARAMS.r, PARAMS.p, salt.toString("base64url"), key.toString("base64url")].join(":");
}

interface ParsedHash {
  options: ScryptOptions;
  salt: Buffer;
  key: Buffer;
}

export function parsePasscodeHash(stored: string): ParsedHash | null {
  const parts = stored.trim().split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  if (![N, r, p].every((n) => Number.isInteger(n) && n > 0)) return null;
  const salt = Buffer.from(parts[4], "base64url");
  const key = Buffer.from(parts[5], "base64url");
  if (salt.length < 16 || key.length !== KEY_LENGTH) return null;
  return { options: { N, r, p }, salt, key };
}

export async function verifyPasscode(input: string, stored: string): Promise<boolean> {
  const parsed = parsePasscodeHash(stored);
  if (!parsed) return false;
  const candidate = await derive(input, parsed.salt, parsed.options);
  return timingSafeEqual(candidate, parsed.key);
}
