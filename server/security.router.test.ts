import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialWorkspace } from "../shared/tarezo";
import { createTarezoRouter } from "./tarezo";
import { createSecurityAttemptLimiter, createSecurityRouter, requireSecondFactor } from "./security";
import { ENROLLMENT_TTL_MS, SECOND_FACTOR_COOKIE, SECOND_FACTOR_COOKIE_OPTIONS, totpCode, VERIFICATION_TTL_MS } from "./security.crypto";
import { memorySecurityRepository, securityContext } from "./security.testUtils";

let repository: ReturnType<typeof memorySecurityRepository>;
let time: number;
const context = () => securityContext();
const make = (ctx = context()) => createSecurityRouter(repository, () => time, () => {}).createCaller(ctx);
const cookieValue = (ctx: ReturnType<typeof context>) => vi.mocked(ctx.res.cookie).mock.calls.at(-1)![1] as string;
const cookieHeader = (ctx: ReturnType<typeof context>) => `${SECOND_FACTOR_COOKIE}=${cookieValue(ctx)}`;

beforeEach(() => {
  vi.stubEnv("OWNER_OPEN_ID", "configured-owner");
  vi.stubEnv("MANUS_PROJECT_ID", "test-project");
  vi.stubEnv("MANUS_JWT_SECRET", "isolated-security-test-key");
  repository = memorySecurityRepository();
  time = Date.now();
});
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

describe("optional security API and privacy", () => {
  it("reports only truthful disabled status without enrolling or writing", async () => {
    expect(await make().status()).toEqual({ enabled: false, verified: false, enrollmentPending: false });
    expect(repository.rows.size).toBe(0);
    await expect(requireSecondFactor(securityContext().req, { openId: "configured-owner" }, repository)).resolves.toBeUndefined();
    expect(repository.rows.size).toBe(0);
    await expect(make().verify({ code: "123456" })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(repository.rows.size).toBe(0);
  });
  it.each([null, "first-visitor", "Configured-owner", "admin-owner"]) ("denies identity %s for every endpoint before storage", async openId => {
    const ctx = securityContext(openId);
    if (ctx.user) { ctx.user.role = "admin"; ctx.user.teamRole = "owner"; }
    const caller = make(ctx), code = openId === null ? "UNAUTHORIZED" : "FORBIDDEN";
    await expect(caller.status()).rejects.toMatchObject({ code });
    await expect(caller.beginEnrollment()).rejects.toMatchObject({ code });
    for (const mutation of [caller.enable, caller.verify, caller.disable]) await expect(mutation({ code: "123456" })).rejects.toMatchObject({ code });
    expect(repository.rows.size).toBe(0);
    expect(repository.read).not.toHaveBeenCalled();
  });
  it("fails closed for missing owner configuration and missing storage", async () => {
    vi.stubEnv("OWNER_OPEN_ID", "");
    await expect(make().status()).rejects.toMatchObject({ code: "FORBIDDEN" });
    vi.stubEnv("OWNER_OPEN_ID", "configured-owner");
    vi.mocked(repository.read).mockRejectedValue(new Error("Storage unavailable"));
    await expect(requireSecondFactor(context().req, { openId: "configured-owner" }, repository)).rejects.toThrow("Storage unavailable");
  });
  it("returns the seed only in explicit enrollment response, stores only ciphertext, and confirms code", async () => {
    const ctx = context(), caller = make(ctx);
    const enrollment = await caller.beginEnrollment();
    expect(Object.keys(enrollment).sort()).toEqual(["otpauthUri", "secret"]);
    expect(enrollment.secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(JSON.stringify([...repository.rows.values()])).not.toContain(enrollment.secret);
    expect(await caller.status()).toEqual({ enabled: false, verified: false, enrollmentPending: true });
    const enabled = await caller.enable({ code: totpCode(enrollment.secret, time) });
    expect(enabled).toEqual({ enabled: true, verified: true, enrollmentPending: false });
    expect(JSON.stringify(enabled)).not.toContain(enrollment.secret);
    const row = repository.rows.get("configured-owner")!;
    expect(row.enabled).toBe(true);
    expect(row.activeSecretCipher).toBeTruthy();
    expect(row.pendingSecretCipher).toBeNull();
    expect(row.pendingExpiresAt).toBeNull();
    expect(ctx.res.cookie).toHaveBeenCalledWith(SECOND_FACTOR_COOKIE, expect.any(String), { ...SECOND_FACTOR_COOKIE_OPTIONS, maxAge: VERIFICATION_TTL_MS });
    expect(ctx.res.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
    expect(await caller.status()).toEqual({ enabled: true, verified: false, enrollmentPending: false });
    expect(await make(securityContext("configured-owner", cookieHeader(ctx))).status()).toEqual(enabled);
    await expect(caller.beginEnrollment()).rejects.toMatchObject({ code: "CONFLICT" });
  });
  it("expires pending enrollment and never enables it without a valid six-digit code", async () => {
    const caller = make();
    await expect(caller.enable({ code: "123456" })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(repository.rows.size).toBe(0);
    const enrollment = await caller.beginEnrollment();
    await expect(caller.enable({ code: "abcdef" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.enable({ code: totpCode(enrollment.secret, time - 300_000) })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repository.rows.get("configured-owner")!.enabled).toBe(false);
    time += ENROLLMENT_TTL_MS;
    expect(await caller.status()).toEqual({ enabled: false, verified: false, enrollmentPending: false });
    await expect(caller.enable({ code: totpCode(enrollment.secret, time) })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
  });
  it("rejects forged fields and rate limits attempts before repository mutation", async () => {
    const ctx = context(), limit = createSecurityAttemptLimiter(2, 60_000, () => time);
    const caller = createSecurityRouter(repository, () => time, limit).createCaller(ctx);
    await expect(caller.enable({ code: "123456", secret: "forged" } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await caller.beginEnrollment();
    await expect(caller.beginEnrollment()).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    time += 60_000;
    await expect(caller.beginEnrollment()).resolves.toHaveProperty("secret");
    expect(await caller.status()).toMatchObject({ enabled: false });
  });
});

describe("verification and conditional workspace gate", () => {
  it("gates queries and commands only after enabling, while security status remains reachable", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(time);
    const ctx = context(), security = make(ctx);
    const workspace = { read: vi.fn(async () => initialWorkspace()), command: vi.fn(async () => initialWorkspace()) };
    const caller = createTarezoRouter(workspace, () => {}, repository).createCaller(ctx);
    expect(await caller.workspace()).toEqual(initialWorkspace());
    const enrollment = await security.beginEnrollment();
    await security.enable({ code: totpCode(enrollment.secret, time) });
    workspace.read.mockClear();
    await expect(caller.workspace()).rejects.toMatchObject({ code: "FORBIDDEN", message: expect.stringContaining("TOTP_REQUIRED") });
    await expect(caller.command({ type: "setEmergency", enabled: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(workspace.read).not.toHaveBeenCalled(); expect(workspace.command).not.toHaveBeenCalled();
    expect(await security.status()).toMatchObject({ enabled: true, verified: false });
    const verified = securityContext("configured-owner", cookieHeader(ctx));
    expect(await createTarezoRouter(workspace, () => {}, repository).createCaller(verified).workspace()).toEqual(initialWorkspace());
    await expect(requireSecondFactor(verified.req, { openId: "configured-owner" }, repository, time + VERIFICATION_TTL_MS)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(createTarezoRouter(workspace, () => {}, repository).createCaller(securityContext("someone-else")).workspace()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
  it("checks current codes, rejects replay atomically, disables only with a fresh active code, and invalidates old generations", async () => {
    const ctx = context(), caller = make(ctx), enrollment = await caller.beginEnrollment();
    const initialCode = totpCode(enrollment.secret, time);
    await caller.enable({ code: initialCode });
    const oldCookie = cookieHeader(ctx);
    await expect(caller.verify({ code: initialCode })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    time += 30_000;
    const code = totpCode(enrollment.secret, time);
    const results = await Promise.allSettled([caller.verify({ code }), caller.verify({ code })]);
    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(1);
    await expect(caller.disable({ code })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    time += 30_000;
    expect(await caller.disable({ code: totpCode(enrollment.secret, time) })).toEqual({ enabled: false, verified: false, enrollmentPending: false });
    expect(ctx.res.clearCookie).toHaveBeenCalledWith(SECOND_FACTOR_COOKIE, SECOND_FACTOR_COOKIE_OPTIONS);
    expect(repository.rows.get("configured-owner")!.activeSecretCipher).toBeNull();
    await expect(requireSecondFactor(ctx.req, { openId: "configured-owner" }, repository, time)).resolves.toBeUndefined();
    const newEnrollment = await caller.beginEnrollment();
    await caller.enable({ code: totpCode(newEnrollment.secret, time) });
    expect(await make(securityContext("configured-owner", oldCookie)).status()).toMatchObject({ enabled: true, verified: false });
  });
});
