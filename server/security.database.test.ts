import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { tarezoSecurity, tarezoWorkspaces } from "../drizzle/schema";
import { getDb } from "./db";
import { appRouter } from "./routers";
import { createSecurityRouter, databaseSecurityRepository, requireSecondFactor } from "./security";
import { decryptTotpSecret, SECOND_FACTOR_COOKIE, totpCode, VERIFICATION_TTL_MS } from "./security.crypto";
import { securityContext } from "./security.testUtils";

const isolated = process.env.MANUS_WEBDEV_TEST_ACTIVE === "1";
const owner = "tarezo-security-isolated-owner";
let time: number;
const ctx = () => securityContext(owner);
const stored = async () => (await getDb())!.select().from(tarezoSecurity).where(eq(tarezoSecurity.ownerOpenId, owner));
const caller = (context = ctx()) => createSecurityRouter(databaseSecurityRepository, () => time, () => {}).createCaller(context);
const cookieHeader = (context: ReturnType<typeof ctx>) => `${SECOND_FACTOR_COOKIE}=${vi.mocked(context.res.cookie).mock.calls.at(-1)![1]}`;

describe.skipIf(!isolated)("TOTP real isolated database and actual appRouter", () => {
  beforeAll(async () => {
    const uri = new URL(process.env.DATABASE_URL!);
    if (process.env.MANUS_TEST_DB_ACTIVE !== "1" || uri.hostname !== "127.0.0.1" || uri.pathname !== "/webdev_migration_test") throw new Error("Refusing non-isolated database writes");
    if (!await getDb()) throw new Error("Isolated database unavailable");
  });
  beforeEach(async () => {
    vi.stubEnv("OWNER_OPEN_ID", owner);
    time = Date.now();
    const db = (await getDb())!;
    await db.delete(tarezoSecurity).where(eq(tarezoSecurity.ownerOpenId, owner));
    await db.delete(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner));
  });
  afterEach(() => vi.unstubAllEnvs());
  afterAll(async () => {
    if (process.env.MANUS_TEST_DB_ACTIVE !== "1") return;
    const db = await getDb();
    if (db) {
      await db.delete(tarezoSecurity).where(eq(tarezoSecurity.ownerOpenId, owner));
      await db.delete(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner));
      await db.$client.end();
    }
  });

  it("replayed additive table is optional: status and workspace reads do not seed security", async () => {
    const actual = appRouter.createCaller(ctx());
    expect(await actual.security.status()).toEqual({ enabled: false, verified: false, enrollmentPending: false });
    expect(await actual.tarezo.workspace()).toHaveProperty("revision", 0);
    expect(await stored()).toHaveLength(0);
    await expect(actual.security.verify({ code: "123456" })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(await stored()).toHaveLength(0);
  });
  it("persists staged enrollment across router instances with authenticated ciphertext only", async () => {
    const first = caller(), enrollment = await first.beginEnrollment();
    const [row] = await stored();
    expect(row.enabled).toBe(false);
    expect(row.activeSecretCipher).toBeNull();
    expect(row.pendingExpiresAt!.getTime()).toBeGreaterThan(time);
    expect(JSON.stringify(row)).not.toContain(enrollment.secret);
    expect(decryptTotpSecret(row.pendingSecretCipher!, owner, "pending")).toBe(enrollment.secret);
    expect(await caller().status()).toEqual({ enabled: false, verified: false, enrollmentPending: true });
    const result = await caller().enable({ code: totpCode(enrollment.secret, time) });
    expect(result).toEqual({ enabled: true, verified: true, enrollmentPending: false });
    const [active] = await stored();
    expect(active.pendingSecretCipher).toBeNull();
    expect(active.pendingExpiresAt).toBeNull();
    expect(active.enabled).toBe(true);
    expect(active.lastUsedStep).toBe(Math.floor(time / 30_000));
    expect(decryptTotpSecret(active.activeSecretCipher!, owner, "active")).toBe(enrollment.secret);
    expect(JSON.stringify(active)).not.toContain(enrollment.secret);
  });
  it("failed code rolls back and never enables or clears the pending seed", async () => {
    const enrollment = await caller().beginEnrollment();
    const before = await stored();
    await expect(caller().enable({ code: totpCode(enrollment.secret, time - 300_000) })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(await stored()).toEqual(before);
  });
  it("actual appRouter gates workspace and commands but exposes seed-free security status", async () => {
    const context = ctx(), security = caller(context), enrollment = await security.beginEnrollment();
    await security.enable({ code: totpCode(enrollment.secret, time) });
    const actual = appRouter.createCaller(ctx());
    expect(await actual.security.status()).toEqual({ enabled: true, verified: false, enrollmentPending: false });
    await expect(actual.tarezo.workspace()).rejects.toMatchObject({ code: "FORBIDDEN", message: expect.stringContaining("TOTP_REQUIRED") });
    await expect(actual.tarezo.command({ type: "setEmergency", enabled: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
    const unlocked = securityContext(owner, cookieHeader(context));
    const verified = appRouter.createCaller(unlocked);
    expect(await verified.security.status()).toEqual({ enabled: true, verified: true, enrollmentPending: false });
    expect(await verified.tarezo.command({ type: "setEmergency", enabled: true })).toHaveProperty("revision", 1);
    await expect(requireSecondFactor(unlocked.req, unlocked.user, databaseSecurityRepository, time + VERIFICATION_TTL_MS)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
  it("two concurrent current-code verifications consume a step once durably", async () => {
    const security = caller(), enrollment = await security.beginEnrollment();
    await security.enable({ code: totpCode(enrollment.secret, time) });
    time += 30_000;
    const code = totpCode(enrollment.secret, time);
    const results = await Promise.allSettled([caller().verify({ code }), caller().verify({ code })]);
    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(1);
    expect((await stored())[0].lastUsedStep).toBe(Math.floor(time / 30_000));
    await expect(caller().verify({ code })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("disable requires a fresh active code, clears encrypted seeds, and persists disabled", async () => {
    const context = ctx(), security = caller(context), enrollment = await security.beginEnrollment();
    await security.enable({ code: totpCode(enrollment.secret, time) });
    const version = (await stored())[0].securityVersion;
    time += 30_000;
    const disabled = await caller(context).disable({ code: totpCode(enrollment.secret, time) });
    expect(disabled).toEqual({ enabled: false, verified: false, enrollmentPending: false });
    const [row] = await stored();
    expect(row.activeSecretCipher).toBeNull(); expect(row.pendingSecretCipher).toBeNull();
    expect(row.securityVersion).not.toBe(version);
    expect(await appRouter.createCaller(ctx()).tarezo.workspace()).toHaveProperty("revision", 0);
  });
  it("sanitizes corrupt ciphertext failure without exposing seed or database error details", async () => {
    const security = caller(), enrollment = await security.beginEnrollment();
    await (await getDb())!.update(tarezoSecurity).set({ pendingSecretCipher: "v1.invalid.invalid.invalid" }).where(eq(tarezoSecurity.ownerOpenId, owner));
    const error = await security.enable({ code: totpCode(enrollment.secret, time) }).catch(error => error);
    expect(error).toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expect(error.message).not.toContain(enrollment.secret);
    expect(error.cause).toBeUndefined();
    expect((await stored())[0].enabled).toBe(false);
  });
  it("actual security API rejects non-owner admins without reading their enrollment", async () => {
    const other = securityContext("not-the-owner");
    other.user!.role = "admin"; other.user!.teamRole = "owner";
    const actual = appRouter.createCaller(other);
    await expect(actual.security.status()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(actual.security.beginEnrollment()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await stored()).toHaveLength(0);
  });
});
