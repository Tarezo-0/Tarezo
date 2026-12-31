import { randomUUID, createCipheriv, createDecipheriv, randomBytes, createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { tarezoWorkspaces } from "../drizzle/schema";
import type { Workspace } from "../shared/tarezo";
import type { ConnectData, ConnectServiceId } from "../shared/connect";
import { ENV } from "./_core/env";
import { protectedProcedure, router } from "./_core/trpc";
import { requireSecondFactor } from "./security";
import { getDb } from "./db";
import { databaseWorkspaceRepository, type WorkspaceRepository } from "./tarezo";

export const CONNECT_SERVICES: ConnectServiceId[] = ["video-tool", "dreamina", "wan22", "capcut", "opencut", "youtube", "meta", "tiktok", "kdp"];

function key() { return createHash("sha256").update(`${ENV.cookieSecret}|${ENV.appId}|tarezo-connect-v1`).digest(); }
function enc(text: string, owner: string, service: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  c.setAAD(Buffer.from(`${owner}:${service}`));
  const ct = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return ["v1", iv.toString("base64url"), c.getAuthTag().toString("base64url"), ct.toString("base64url")].join(".");
}
function dec(data: string, owner: string, service: string) {
  const [v, ivB, tagB, ctB] = data.split(".");
  if (v !== "v1") throw new Error("bad cipher");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(ivB, "base64url"));
  d.setAAD(Buffer.from(`${owner}:${service}`));
  d.setAuthTag(Buffer.from(tagB, "base64url"));
  return Buffer.concat([d.update(Buffer.from(ctB, "base64url")), d.final()]).toString("utf8");
}

async function persistConnect(owner: string, mutate: (ws: Workspace) => Workspace, title: string, detail: string): Promise<Workspace> {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذّر الوصول إلى التخزين الدائم" });
  return db.transaction(async tx => {
    const [row] = await tx.select().from(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner)).limit(1).for("update");
    if (!row || row.ownerOpenId !== owner || row.state.revision !== row.revision) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذّر الوصول إلى التخزين الدائم" });
    const next = mutate(structuredClone(row.state));
    next.activity.unshift({ id: randomUUID(), title, detail, type: "info", createdAt: new Date().toISOString() });
    next.activity = next.activity.slice(0, 500);
    next.revision++;
    if (Buffer.byteLength(JSON.stringify(next), "utf8") > 4_000_000) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "تجاوزت مساحة العمل حد التخزين" });
    const result = await tx.update(tarezoWorkspaces).set({ state: next, revision: next.revision, updatedAt: new Date() }).where(and(eq(tarezoWorkspaces.id, row.id), eq(tarezoWorkspaces.ownerOpenId, owner), eq(tarezoWorkspaces.revision, row.revision)));
    if (result[0].affectedRows !== 1) throw new TRPCError({ code: "CONFLICT", message: "تعارضت تحديثات متزامنة؛ حدّث الصفحة وأعد المحاولة" });
    return next;
  });
}

const serviceSchema = z.enum(["video-tool", "dreamina", "wan22", "capcut", "opencut", "youtube", "meta", "tiktok", "kdp"]);
const ownerOnly = protectedProcedure.use(async ({ ctx, next }) => {
  if (!ENV.ownerOpenId || !ctx.user || ctx.user.openId !== ENV.ownerOpenId) throw new TRPCError({ code: "FORBIDDEN", message: "هذه المساحة خاصة بمالك المشروع فقط" });
  await requireSecondFactor(ctx.req, ctx.user);
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export function createConnectRouter(repository: WorkspaceRepository = databaseWorkspaceRepository) {
  return router({
    state: ownerOnly.query(async ({ ctx }) => {
      const ws = await repository.read(ctx.user.openId);
      const out: Record<ConnectServiceId, { step: number; hasSecret: boolean; verifiedName?: string }> = {} as never;
      for (const s of CONNECT_SERVICES) {
        const c = ws.connectData?.[s];
        out[s] = { step: c?.step ?? 0, hasSecret: !!c?.secretCipher, verifiedName: c?.verifiedName };
      }
      return out;
    }),
    setStep: ownerOnly.input(z.object({ service: serviceSchema, step: z.number().int().min(0).max(20) }).strict()).mutation(async ({ ctx, input }) => {
      return persistConnect(ctx.user.openId, ws => {
        const data: ConnectData = { ...(ws.connectData ?? {}) };
        data[input.service] = { ...(data[input.service] ?? { step: 0, updatedAt: new Date().toISOString() }), step: input.step, updatedAt: new Date().toISOString() };
        ws.connectData = data;
        return ws;
      }, "تقدّم الربط", `${input.service}: الخطوة ${input.step + 1}`);
    }),
    saveSecret: ownerOnly.input(z.object({ service: serviceSchema, secret: z.string().trim().min(8).max(4000) }).strict()).mutation(async ({ ctx, input }) => {
      const cipher = enc(input.secret, ctx.user.openId, input.service);
      return persistConnect(ctx.user.openId, ws => {
        const data: ConnectData = { ...(ws.connectData ?? {}) };
        data[input.service] = { ...(data[input.service] ?? { step: 0, updatedAt: new Date().toISOString() }), secretCipher: cipher, updatedAt: new Date().toISOString() };
        ws.connectData = data;
        return ws;
      }, "حُفظ مفتاح مشفّر", `${input.service}: حُفظ المفتاح مشفّرًا ولا يظهر في الواجهة.`);
    }),
    check: ownerOnly.input(z.object({ service: serviceSchema }).strict()).mutation(async ({ ctx, input }) => {
      const ws = await repository.read(ctx.user.openId);
      const c = ws.connectData?.[input.service];
      const fail = (message: string) => ({ ok: false, message });
      if (!c?.secretCipher) return fail("لم تلصق المفتاح بعد. الصق المفتاح في الخانة ثم اضغط فحص.");
      let secret = "";
      try { secret = dec(c.secretCipher, ctx.user.openId, input.service); } catch { return fail("المفتاح المحفوظ غير صالح. الصق المفتاح من جديد."); }
      const verified = async (name: string) => {
        await persistConnect(ctx.user.openId, w => {
          const data: ConnectData = { ...(w.connectData ?? {}) };
          data[input.service] = { ...(data[input.service] ?? { step: 0, updatedAt: new Date().toISOString() }), verifiedName: name, updatedAt: new Date().toISOString() };
          w.connectData = data;
          return w;
        }, "نجح فحص الربط", `${input.service}: ${name}`);
        return { ok: true, message: `نجح! ${name}` };
      };
      try {
        if (input.service === "youtube") {
          const r = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true&key=${encodeURIComponent(secret)}`, { signal: AbortSignal.timeout(10000) });
          if (!r.ok) return fail(r.status === 400 || r.status === 403 ? "مفتاح غير صالح أو YouTube Data API غير مفعّلة في مشروعك. فعّل الـAPI ثم أعد المحاولة." : `فشل الفحص (رمز ${r.status}). جرّب مجددًا.`);
          const j = await r.json() as { items?: { snippet?: { title?: string } }[] };
          return verified(`قناتك: ${j.items?.[0]?.snippet?.title ?? "قناتك"}`);
        }
        if (input.service === "meta") {
          const r = await fetch(`https://graph.facebook.com/v21.0/me?access_token=${encodeURIComponent(secret)}`, { signal: AbortSignal.timeout(10000) });
          if (!r.ok) return fail("رمز Meta غير صالح أو انتهت صلاحيته. أنشئ رمزًا جديدًا من تطبيقك.");
          const j = await r.json() as { name?: string };
          return verified(`حسابك: ${j.name ?? "حسابك"}`);
        }
        if (input.service === "tiktok") {
          const r = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name", { headers: { Authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(10000) });
          if (!r.ok) return fail("رمز TikTok غير صالح. تأكد من مراجعة التطبيق وإعادة إنشاء الرمز.");
          const j = await r.json() as { data?: { user?: { display_name?: string } } };
          return verified(`حسابك: ${j.data?.user?.display_name ?? "حسابك"}`);
        }
        return fail("هذه الخدمة لا تحتاج مفتاحًا. اتبع خطوات المرشد اليدوية في البطاقة.");
      } catch {
        return fail("تعذر الاتصال بالخدمة. تحقق من الإنترنت ثم اضغط فحص مجددًا.");
      }
    }),
  });
}
export const connectRouter = createConnectRouter();
