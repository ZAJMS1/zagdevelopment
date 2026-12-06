/**
 * Prints the ADMIN_PASSCODE_HASH value for a new editor passcode.
 *
 *   npm run hash-passcode
 *   npm run hash-passcode -- --allow-short
 *
 * Type the passcode at the prompt (it is not echoed), or pipe it in on stdin.
 * Passcodes under 16 characters are refused unless --allow-short is given.
 * The sign-in lockout still limits guessing, but a short passcode is easier
 * to guess.
 *
 * Same format as lib/admin/passcode.ts: scrypt:N:r:p:salt:hash (base64url).
 */
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";

const MIN_LENGTH = 16;
const PARAMS = { N: 16384, r: 8, p: 1 };

async function readHidden(prompt) {
  const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: true });
  process.stderr.write(prompt);
  rl._writeToOutput = () => {};
  return new Promise((resolve) =>
    rl.question("", (answer) => {
      rl.close();
      process.stderr.write("\n");
      resolve(answer);
    }),
  );
}

async function readPiped() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data.replace(/\r?\n$/, "");
}

const allowShort = process.argv.includes("--allow-short");
const passcode = process.stdin.isTTY
  ? await readHidden(`New editor passcode (${MIN_LENGTH}+ characters): `)
  : await readPiped();

if (!passcode) {
  console.error("The passcode cannot be empty.");
  process.exit(1);
}
if (passcode.length < MIN_LENGTH && !allowShort) {
  console.error(
    `The passcode must be at least ${MIN_LENGTH} characters. Run with -- --allow-short to keep a shorter one anyway.`,
  );
  process.exit(1);
}

const salt = randomBytes(16);
const key = await new Promise((resolve, reject) =>
  scrypt(passcode, salt, 32, { ...PARAMS, maxmem: 64 * 1024 * 1024 }, (err, k) =>
    err ? reject(err) : resolve(k),
  ),
);
console.log(
  ["scrypt", PARAMS.N, PARAMS.r, PARAMS.p, salt.toString("base64url"), key.toString("base64url")].join(":"),
);
