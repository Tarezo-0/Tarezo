import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { parse } from "cookie";
import { eq, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { z } from "zod";
import { tarezoSecurity } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import {
  decryptTotpSecret, encryptTotpSecret, enrollmentUri, matchTotpStep, newTotpSecret,
  ENROLLMENT_TTL_MS, SECOND_FACTOR_COOKIE, SECOND_FACTOR_COOKIE_OPTIONS,
  signSecondFactorCookie, verifySecondFactorCookie, VERIFICATION_TTL_MS,
} from "./security.crypto";

export type SecurityRow = Pick<typeof tarezoSecurity.$inferSelect, "ownerOpenId" | "enabled" | "activeSecretCipher" | "pendingSecretCipher" | "pendingExpiresAt" | "securityVersion" | "lastUsedStep">;
export interface SecurityRepository {
  read(owner: string): Promise<SecurityRow | null>;
  /** Atomically locks the owner row; callback failure rolls back all writes. */
  change<T>(owner: string, update: (row: SecurityRow) => { row: SecurityRow; result: T }): Promise<T>;
}
export const emptySecurityRow = (owner: string): SecurityRow => ({ ownerOpenId: owner, enabled: false, activeSecretCipher: null, pendingSecretCipher: null, pendingExpiresAt: null, securityVersion: randomUUID(), lastUsedStep: -1 });
const unavailable = () => new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذّر الوصول إلى إعدادات الأمان؛ أعد المحاولة" });

export const databaseSecurityRepository: SecurityRepository = {
  async read(owner) {
    const db = await getDb();
    if (!db) throw unavailable();
    try {
      const [row] = await db.select().from(tarezoSecurity).where(eq(tarezoSecurity.ownerOpenId, owner)).limit(1);
      if (row && row.ownerOpenId !== owner) throw unavailable();
      return row ?? null;
    } catch { throw unavailable(); }
  },
  async change(owner, update) {
    const db = await getDb();
    if (!db) throw unavailable();
    try {
      return await db.transaction(async tx => {
        await tx.insert(tarezoSecurity).values(emptySecurityRow(owner)).onDuplicateKeyUpdate({ set: { ownerOpenId: sql`${tarezoSecurity.ownerOpenId}` } });
        const [current] = await tx.select().from(tarezoSecurity).where(eq(tarezoSecurity.ownerOpenId, owner)).limit(1).for("update");
        if (!current || current.ownerOpenId !== owner) throw unavailable();
        const { row, result } = update(current);
        if (row.ownerOpenId !== owner) throw unavailable();
        await tx.update(tarezoSecurity).set({ ...row, updatedAt: new Date() }).where(eq(tarezoSecurity.ownerOpenId, owner));
        return result;
      });
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      // No raw DB/cipher errors or their causes: they may contain encrypted seeds.
      throw unavailable();
    }
  },
};

export function requireOwner(user: { openId: string } | null | undefined): asserts user is { openId: string } {
  if (!user) throw new TRPCError({ code: "UNAUTHORIZED", message: "يجب تسجيل الدخول أولًا" });
  if (!ENV.ownerOpenId || user.openId !== ENV.ownerOpenId) throw new TRPCError({ code: "FORBIDDEN", message: "هذه المساحة خاصة بمالك المشروع فقط" });
}
function cookieFrom(req: Pick<Request, "headers">): string | undefined {
  try { return parse(req.headers.cookie ?? "")[SECOND_FACTOR_COOKIE]; } catch { return undefined; }
}
export type SecurityStatus = { enabled: boolean; verified: boolean; enrollmentPending: boolean };
async function statusFor(req: Pick<Request, "headers">, owner: string, row: SecurityRow | null, now: number): Promise<SecurityStatus> {
  return {
    enabled: row?.enabled ?? false,
    verified: row?.enabled ? await verifySecondFactorCookie(cookieFrom(req), owner, row.securityVersion, now) : false,
    enrollmentPending: !row?.enabled && !!row?.pendingSecretCipher && !!row.pendingExpiresAt && row.pendingExpiresAt.getTime() > now,
  };
}

/** Called for both workspace queries and commands, but never for security status. */
export async function requireSecondFactor(req: Pick<Request, "headers">, user: { openId: string } | null | undefined, repository: SecurityRepository = databaseSecurityRepository, now = Date.now()): Promise<void> {
  requireOwner(user);
  const row = await repository.read(user.openId);
  if (row?.enabled && !(await statusFor(req, user.openId, row, now)).verified) {
    throw new TRPCError({ code: "FORBIDDEN", message: "TOTP_REQUIRED: أدخل رمز المصادقة لفتح مساحة العمل" });
  }
}

/** Best-effort bounded per-process attempt limiter, not a distributed WAF. */
export function createSecurityAttemptLimiter(limit = 10, windowMs = 60_000, now = Date.now) {
  let bucket: { owner: string; count: number; until: number } | undefined;
  return (owner: string) => {
    const time = now();
    if (!bucket || bucket.owner !== owner || bucket.until <= time) bucket = { owner, count: 0, until: time + windowMs };
    if (bucket.count >= limit) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "محاولات كثيرة؛ انتظر دقيقة قبل المحاولة مجددًا" });
    bucket.count++;
  };
}
const codeInput = z.object({ code: z.string().regex(/^\d{6}$/, "أدخل رمزًا من ستة أرقام") }).strict();
const badCode = () => new TRPCError({ code: "BAD_REQUEST", message: "الرمز غير صالح أو استُخدم سابقًا؛ استخدم رمزًا جديدًا" });
function activeCodeStep(row: SecurityRow, code: string, now: number): number {
  if (!row.enabled || !row.activeSecretCipher) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "المصادقة الثنائية غير مفعّلة" });
  const step = matchTotpStep(decryptTotpSecret(row.activeSecretCipher, row.ownerOpenId, "active"), code, now);
  if (step === null || step <= row.lastUsedStep) throw badCode();
  return step;
}
async function setVerificationCookie(res: Pick<Response, "cookie">, owner: string, version: string, now: number) {
  const token = await signSecondFactorCookie(owner, version, now);
  res.cookie(SECOND_FACTOR_COOKIE, token, { ...SECOND_FACTOR_COOKIE_OPTIONS, maxAge: VERIFICATION_TTL_MS });
}

export function createSecurityRouter(repository: SecurityRepository = databaseSecurityRepository, now = Date.now, limit = createSecurityAttemptLimiter()) {
  const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
    requireOwner(ctx.user);
    return next({ ctx: { ...ctx, user: ctx.user } });
  });
  const mutationProcedure = ownerProcedure.use(({ ctx, next }) => {
    limit(ctx.user.openId);
    // Sensitive enrollment responses must not be cached by browsers/proxies.
    ctx.res.setHeader("Cache-Control", "no-store");
    return next();
  });
  return router({
    status: ownerProcedure.query(async ({ ctx }) => {
      ctx.res.setHeader("Cache-Control", "no-store");
      return statusFor(ctx.req, ctx.user.openId, await repository.read(ctx.user.openId), now());
    }),
    beginEnrollment: mutationProcedure.mutation(async ({ ctx }) => {
      const owner = ctx.user.openId, time = now();
      const secret = newTotpSecret();
      const result = await repository.change(owner, row => {
        if (row.enabled) throw new TRPCError({ code: "CONFLICT", message: "المصادقة الثنائية مفعّلة؛ عطّلها برمز صالح قبل تغيير المفتاح" });
        return {
          row: { ...row, pendingSecretCipher: encryptTotpSecret(secret, owner, "pending"), pendingExpiresAt: new Date(time + ENROLLMENT_TTL_MS) },
          result: { secret, otpauthUri: enrollmentUri(secret, owner) },
        };
      });
      // This is the only API response containing the owner's seed.
      return result;
    }),
    enable: mutationProcedure.input(codeInput).mutation(async ({ ctx, input }) => {
      const owner = ctx.user.openId, time = now();
      const version = await repository.change(owner, row => {
        if (row.enabled) throw new TRPCError({ code: "CONFLICT", message: "المصادقة الثنائية مفعّلة بالفعل" });
        if (!row.pendingSecretCipher || !row.pendingExpiresAt || row.pendingExpiresAt.getTime() <= time) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "ابدأ إعدادًا جديدًا؛ انتهت صلاحية المفتاح المعلّق أو لم يبدأ الإعداد" });
        const secret = decryptTotpSecret(row.pendingSecretCipher, owner, "pending");
        const step = matchTotpStep(secret, input.code, time);
        if (step === null) throw badCode();
        const securityVersion = randomUUID();
        return { row: { ...row, enabled: true, activeSecretCipher: encryptTotpSecret(secret, owner, "active"), pendingSecretCipher: null, pendingExpiresAt: null, securityVersion, lastUsedStep: step }, result: securityVersion };
      });
      await setVerificationCookie(ctx.res, owner, version, time);
      return { enabled: true, verified: true, enrollmentPending: false } satisfies SecurityStatus;
    }),
    verify: mutationProcedure.input(codeInput).mutation(async ({ ctx, input }) => {
      const owner = ctx.user.openId, time = now();
      const version = await repository.change(owner, row => {
        const step = activeCodeStep(row, input.code, time);
        return { row: { ...row, lastUsedStep: step }, result: row.securityVersion };
      });
      await setVerificationCookie(ctx.res, owner, version, time);
      return { enabled: true, verified: true, enrollmentPending: false } satisfies SecurityStatus;
    }),
    disable: mutationProcedure.input(codeInput).mutation(async ({ ctx, input }) => {
      const owner = ctx.user.openId, time = now();
      await repository.change(owner, row => {
        activeCodeStep(row, input.code, time);
        return { row: { ...row, enabled: false, activeSecretCipher: null, pendingSecretCipher: null, pendingExpiresAt: null, securityVersion: randomUUID(), lastUsedStep: -1 }, result: undefined };
      });
      ctx.res.clearCookie(SECOND_FACTOR_COOKIE, SECOND_FACTOR_COOKIE_OPTIONS);
      return { enabled: false, verified: false, enrollmentPending: false } satisfies SecurityStatus;
    }),
  });
}
export const securityRouter = createSecurityRouter();
