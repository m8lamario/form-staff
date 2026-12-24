const encoder = new TextEncoder();

export const COOKIE_NAME = "leonessa_admin";
const SESSION_DAYS = 7;

function adminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim() ?? "";
  return value.length > 0 ? value : null;
}

export function isAdminPasswordConfigured(): boolean {
  return adminPassword() !== null;
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(value: string): Promise<string> {
  const password = adminPassword();
  if (!password) {
    throw new Error("ADMIN_PASSWORD non è configurata");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return toHex(signature);
}

function timingSafeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let mismatch = a.length === b.length ? 0 : 1;
  for (let i = 0; i < length; i += 1) {
    mismatch |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return mismatch === 0;
}

export async function createSessionToken(): Promise<string> {
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = String(expiresAt);
  const signature = await hmac(payload);
  return `${payload}.${signature}`;
}

export async function isValidSessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  if (!adminPassword()) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expected = await hmac(payload);
  return timingSafeEqual(signature, expected);
}

export function isValidAdminPassword(password: unknown): boolean {
  const expected = adminPassword();
  if (!expected) return false;
  if (typeof password !== "string" || password.length === 0) return false;
  return timingSafeEqual(password, expected);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}
