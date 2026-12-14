/** Local access: email and password stay on this device.
 *  No server call, no sync, no recovery link. PBKDF2-SHA256 with a random salt. */

export type Account = {
  email: string;
  salt: string; // base64, random per account
  hash: string; // base64, PBKDF2-SHA256 of the password
  iterations: number;
  createdAt: string;
};

const ITERATIONS = 150_000;
const MIN_PASSWORD = 6;

export const MIN_PASSWORD_LENGTH = MIN_PASSWORD;

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...Array.from(bytes)));

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const emailLooksValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export async function hashPassword(
  password: string,
  saltBase64?: string,
  iterations = ITERATIONS,
): Promise<{ salt: string; hash: string; iterations: number }> {
  const salt = saltBase64 ? fromBase64(saltBase64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256,
  );
  return { salt: toBase64(salt), hash: toBase64(new Uint8Array(bits)), iterations };
}

/** Same email and same password on this device only. */
export async function verifyPassword(password: string, account: Account): Promise<boolean> {
  if (account.email !== undefined && !account.salt) return false;
  const { hash } = await hashPassword(password, account.salt, account.iterations || ITERATIONS);
  if (hash.length !== account.hash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ account.hash.charCodeAt(i);
  return diff === 0;
}

export async function buildAccount(email: string, password: string): Promise<Account> {
  const { salt, hash, iterations } = await hashPassword(password);
  return {
    email: normalizeEmail(email),
    salt,
    hash,
    iterations,
    createdAt: new Date().toISOString(),
  };
}

export const isAccount = (value: unknown): value is Account => {
  const account = value as Account | undefined;
  return Boolean(account && typeof account.email === "string" && typeof account.hash === "string" && typeof account.salt === "string");
};
