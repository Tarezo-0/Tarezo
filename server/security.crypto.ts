import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./_core/env";

export const SECOND_FACTOR_COOKIE = "__Host-tarezo_2fa";
export const VERIFICATION_TTL_MS = 15 * 60_000;
export const ENROLLMENT_TTL_MS = 10 * 60_000;
export const SECOND_FACTOR_COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" };
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function encodeBase32(bytes: Buffer): string {
  let bits = 0, value = 0, result = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { bits -= 5; result += alphabet[(value >>> bits) & 31]; }
  }
  if (bits) result += alphabet[(value << (5 - bits)) & 31];
  return result;
}

function decodeBase32(secret: string): Buffer {
  if (!/^[A-Z2-7]+$/.test(secret)) throw new Error("Invalid TOTP encoding");
  let bits = 0, value = 0;
  const result: number[] = [];
  for (const char of secret) {
    value = (value << 5) | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) { bits -= 8; result.push((value >>> bits) & 255); }
  }
  return Buffer.from(result);
}

export function newTotpSecret(): string { return encodeBase32(randomBytes(20)); }

/** RFC 4226 truncation + RFC 6238 30-second time counter, SHA-1 by default. */
export function totpCode(secret: string, timeMs = Date.now(), digits: 6 | 8 = 6, algorithm: "sha1" | "sha256" | "sha512" = "sha1"): string {
  const step = Math.floor(timeMs / 30_000);
  if (!Number.isSafeInteger(step) || step < 0) throw new Error("Invalid TOTP time");
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac(algorithm, decodeBase32(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return ((digest.readUInt32BE(offset) & 0x7fffffff) % (10 ** digits)).toString().padStart(digits, "0");
}

/** Only six-digit production codes; one adjacent step of clock tolerance. */
export function matchTotpStep(secret: string, code: string, timeMs = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const step = Math.floor(timeMs / 30_000);
  for (const delta of [0, -1, 1]) {
    const candidate = step + delta;
    if (candidate >= 0 && timingSafeEqual(Buffer.from(code), Buffer.from(totpCode(secret, candidate * 30_000)))) return candidate;
  }
  return null;
}

function deriveKey(purpose: string): Buffer {
  if (!ENV.cookieSecret) throw new Error("Security signing configuration unavailable");
  return Buffer.from(hkdfSync("sha256", ENV.cookieSecret, "tarezo-security-v1", purpose, 32));
}
const aad = (owner: string, purpose: "pending" | "active") => Buffer.from(JSON.stringify(["tarezo-totp-v1", ENV.appId, owner, purpose]));

/** AES-256-GCM, random nonce, authenticated owner/project/secret purpose. */
export function encryptTotpSecret(secret: string, owner: string, purpose: "pending" | "active"): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey("secret-encryption"), iv);
  cipher.setAAD(aad(owner, purpose));
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), ciphertext.toString("base64url")].join(".");
}

export function decryptTotpSecret(encrypted: string, owner: string, purpose: "pending" | "active"): string {
  const parts = encrypted.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") throw new Error("Invalid security ciphertext");
  const iv = Buffer.from(parts[1], "base64url"), tag = Buffer.from(parts[2], "base64url");
  if (iv.length !== 12 || tag.length !== 16) throw new Error("Invalid security ciphertext");
  const decipher = createDecipheriv("aes-256-gcm", deriveKey("secret-encryption"), iv);
  decipher.setAAD(aad(owner, purpose));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(Buffer.from(parts[3], "base64url")), decipher.final()]).toString("utf8");
}

export function enrollmentUri(secret: string, owner: string): string {
  const params = new URLSearchParams({ secret, issuer: "Tarezo", algorithm: "SHA1", digits: "6", period: "30" });
  return `otpauth://totp/${encodeURIComponent(`Tarezo:${owner}`)}?${params}`;
}

export async function signSecondFactorCookie(owner: string, version: string, nowMs = Date.now()): Promise<string> {
  return new SignJWT({ purpose: "owner-totp", version })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer("tarezo-security-v1").setAudience(ENV.appId).setSubject(owner)
    .setIssuedAt(Math.floor(nowMs / 1000)).setExpirationTime(Math.floor((nowMs + VERIFICATION_TTL_MS) / 1000))
    .sign(deriveKey("verification-cookie"));
}

export async function verifySecondFactorCookie(token: string | undefined, owner: string, version: string, nowMs = Date.now()): Promise<boolean> {
  if (!token || token.length > 4096) return false;
  try {
    const { payload } = await jwtVerify(token, deriveKey("verification-cookie"), {
      algorithms: ["HS256"], issuer: "tarezo-security-v1", audience: ENV.appId, subject: owner,
      currentDate: new Date(nowMs), maxTokenAge: "15m",
    });
    const now = Math.floor(nowMs / 1000);
    return payload.purpose === "owner-totp" && payload.version === version && typeof payload.iat === "number" && payload.iat <= now && typeof payload.exp === "number" && payload.exp > now && payload.exp - payload.iat <= VERIFICATION_TTL_MS / 1000;
  } catch { return false; }
}
