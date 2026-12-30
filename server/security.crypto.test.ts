import { createCipheriv, hkdfSync, randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  decryptTotpSecret, encodeBase32, encryptTotpSecret, enrollmentUri, matchTotpStep,
  newTotpSecret, signSecondFactorCookie, totpCode, verifySecondFactorCookie, VERIFICATION_TTL_MS,
} from "./security.crypto";

beforeEach(() => {
  vi.stubEnv("SESSION_SECRET", "test-only-session-secret-with-more-than-32-characters");
  vi.stubEnv("MANUS_JWT_SECRET", "old-test-secret-used-only-for-legacy-fixture-material");
  vi.stubEnv("MANUS_PROJECT_ID", "old-test-project");
});
afterEach(() => vi.unstubAllEnvs());

const vectors = [
  [59, "94287082", "46119246", "90693936"],
  [1111111109, "07081804", "68084774", "25091201"],
  [1111111111, "14050471", "67062674", "99943326"],
  [1234567890, "89005924", "91819424", "93441116"],
  [2000000000, "69279037", "90698825", "38618901"],
  [20000000000, "65353130", "77737706", "47863826"],
] as const;
const algorithms = ["sha1", "sha256", "sha512"] as const;
const publicTestKeys = ["12345678901234567890", "12345678901234567890123456789012", "1234567890".repeat(6) + "1234"];

describe("RFC6238 implementation", () => {
  for (const [time, ...expected] of vectors) {
    algorithms.forEach((algorithm, index) => {
      it(`matches RFC vector ${time} (${algorithm})`, () => {
        expect(totpCode(encodeBase32(Buffer.from(publicTestKeys[index])), time * 1000, 8, algorithm)).toBe(expected[index]);
      });
    });
  }
  it("matches current six-digit codes with adjacent-step tolerance", () => {
    const secret = newTotpSecret(), now = Date.now(), step = Math.floor(now / 30_000);
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    for (const delta of [-1, 0, 1]) expect(matchTotpStep(secret, totpCode(secret, (step + delta) * 30_000), now)).toBe(step + delta);
    expect(matchTotpStep(secret, totpCode(secret, (step - 3) * 30_000), now)).toBeNull();
    expect(matchTotpStep(secret, "12345", now)).toBeNull();
    expect(matchTotpStep(secret, "12a456", now)).toBeNull();
  });
  it("generates distinct seeds and a standard manual-entry URI", () => {
    const secret = newTotpSecret();
    expect(newTotpSecret()).not.toBe(secret);
    const uri = new URL(enrollmentUri(secret, "owner example"));
    expect(uri.protocol).toBe("otpauth:");
    expect(uri.searchParams.get("secret")).toBe(secret);
    expect(uri.searchParams.get("issuer")).toBe("Tarezo");
    expect(uri.searchParams.get("period")).toBe("30");
    expect(uri.searchParams.get("digits")).toBe("6");
  });
});

function makeLegacyCipher(secret: string, owner: string, purpose: "pending" | "active") {
  const oldKey = Buffer.from(hkdfSync("sha256", "old-test-secret-used-only-for-legacy-fixture-material", "tarezo-security-v1", "secret-encryption", 32));
  const aad = Buffer.from(JSON.stringify(["tarezo-totp-v1", "old-test-project", owner, purpose]));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", oldKey, iv);
  cipher.setAAD(aad);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(".");
}

describe("encrypted server-side TOTP persistence", () => {
  it("uses randomized AES-256-GCM ciphertext and binds owner and purpose", () => {
    const secret = newTotpSecret();
    const encrypted = encryptTotpSecret(secret, "owner", "pending");
    expect(encrypted.startsWith("v2.")).toBe(true);
    expect(encrypted).not.toContain(secret);
    expect(encryptTotpSecret(secret, "owner", "pending")).not.toBe(encrypted);
    expect(decryptTotpSecret(encrypted, "owner", "pending")).toBe(secret);
    expect(() => decryptTotpSecret(encrypted, "different-owner", "pending")).toThrow();
    expect(() => decryptTotpSecret(encrypted, "owner", "active")).toThrow();
    const parts = encrypted.split(".");
    const bytes = Buffer.from(parts[3], "base64url"); bytes[0] ^= 1; parts[3] = bytes.toString("base64url");
    expect(() => decryptTotpSecret(parts.join("."), "owner", "pending")).toThrow();
    vi.stubEnv("SESSION_SECRET", "different-session-secret-with-more-than-32-characters");
    expect(() => decryptTotpSecret(encrypted, "owner", "pending")).toThrow();
  });
  it("reads existing v1 TOTP records when optional legacy secrets are supplied", () => {
    const secret = newTotpSecret();
    const legacy = makeLegacyCipher(secret, "old-owner", "active");
    expect(decryptTotpSecret(legacy, "old-owner", "active")).toBe(secret);
    vi.stubEnv("LEGACY_TOTP_SECRET", "");
    vi.stubEnv("MANUS_JWT_SECRET", "");
    expect(() => decryptTotpSecret(legacy, "old-owner", "active")).toThrow("LEGACY_TOTP_SECRET");
  });
  it("requires a sufficiently long new signing secret", () => {
    vi.stubEnv("SESSION_SECRET", "");
    expect(() => encryptTotpSecret(newTotpSecret(), "owner", "pending")).toThrow("configuration unavailable");
  });
});

describe("recent signed second-factor cookie", () => {
  const now = 1_800_000_000_000;
  it("binds owner, generation, signature, issue time, and strict expiration", async () => {
    const token = await signSecondFactorCookie("owner", "generation-one", now);
    expect(await verifySecondFactorCookie(token, "owner", "generation-one", now)).toBe(true);
    expect(await verifySecondFactorCookie(token, "other-owner", "generation-one", now)).toBe(false);
    expect(await verifySecondFactorCookie(token, "owner", "generation-two", now)).toBe(false);
    expect(await verifySecondFactorCookie(token, "owner", "generation-one", now - 1000)).toBe(false);
    expect(await verifySecondFactorCookie(token, "owner", "generation-one", now + VERIFICATION_TTL_MS - 1000)).toBe(true);
    expect(await verifySecondFactorCookie(token, "owner", "generation-one", now + VERIFICATION_TTL_MS)).toBe(false);
    const parts = token.split(".");
    const bytes = Buffer.from(parts[2], "base64url"); bytes[0] ^= 1; parts[2] = bytes.toString("base64url");
    expect(await verifySecondFactorCookie(parts.join("."), "owner", "generation-one", now)).toBe(false);
    vi.stubEnv("SESSION_SECRET", "different-session-secret-with-more-than-32-characters");
    expect(await verifySecondFactorCookie(token, "owner", "generation-one", now)).toBe(false);
  });
  it("rejects missing and malformed cookies", async () => {
    expect(await verifySecondFactorCookie(undefined, "owner", "v", now)).toBe(false);
    expect(await verifySecondFactorCookie("malformed", "owner", "v", now)).toBe(false);
  });
});
