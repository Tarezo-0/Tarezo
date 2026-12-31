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
import { AI_PROVIDER_IDS, AI_PROVIDER_LABELS, AI_TASK_IDS, DEFAULT_AI_ROUTING, type AiProviderId, type AiRouting, type AiTaskId } from "../shared/ai-routing";

export const CONNECT_SERVICES: ConnectServiceId[] = ["video-tool", "dreamina", "wan22", "capcut", "opencut", "gemini", "openai", "groq", "openrouter", "deepseek", "youtube", "meta", "tiktok", "kdp"];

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

const serviceSchema = z.enum(["video-tool", "dreamina", "wan22", "capcut", "opencut", "gemini", "openai", "groq", "openrouter", "deepseek", "youtube", "meta", "tiktok", "kdp"]);

const AI_PROVIDER_CHECK_URLS: Record<AiProviderId, string> = {
  gemini: "https://generativelanguage.googleapis.com/v1beta/models",
  openai: "https://api.openai.com/v1/models",
  groq: "https://api.groq.com/openai/v1/models",
  openrouter: "https://openrouter.ai/api/v1/key",
  deepseek: "https://api.deepseek.com/models",
};

export async function checkAiProviderKey(provider: AiProviderId, secret: string, request: typeof fetch = fetch) {
  const headers: Record<string, string> = provider === "gemini"
    ? { "x-goog-api-key": secret }
    : { Authorization: `Bearer ${secret}` };
  const response = await request(AI_PROVIDER_CHECK_URLS[provider], {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    if (response.status === 401) return { ok: false as const, message: `مفتاح ${AI_PROVIDER_LABELS[provider]} غير مقبول؛ تأكد من نسخه كاملًا.` };
    if (response.status === 403) return { ok: false as const, message: `رفض ${AI_PROVIDER_LABELS[provider]} هذا الفحص بسبب صلاحيات المفتاح أو قيود المشروع.` };
    if (response.status === 429) return { ok: false as const, message: `تعذّر الفحص الآن بسبب حدّ الطلبات لدى ${AI_PROVIDER_LABELS[provider]}؛ لم يُرسل أي طلب توليد.` };
    return { ok: false as const, message: `فشل فحص ${AI_PROVIDER_LABELS[provider]} برمز HTTP ${response.status}. جرّب لاحقًا.` };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { return { ok: false as const, message: `وصل رد غير مفهوم من ${AI_PROVIDER_LABELS[provider]}.` }; }
  const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const valid = provider === "openrouter"
    ? !!record.data && typeof record.data === "object"
    : Array.isArray(provider === "gemini" ? record.models : record.data);
  if (!valid) return { ok: false as const, message: `لم تكن استجابة ${AI_PROVIDER_LABELS[provider]} بالشكل المتوقع؛ لم نعتبر المفتاح متحققًا.` };
  return { ok: true as const, message: `قبل ${AI_PROVIDER_LABELS[provider]} طلب فحص القراءة. هذا لا يختبر توليد المحتوى أو صلاحية نموذج بعينه.` };
}

type GenerationTestResult = { ok: boolean; message: string; modelReported: string | null };
const generationFailure = (message: string): GenerationTestResult => ({ ok: false, message, modelReported: null });

export function resolveAiTaskModel(routing: AiRouting | undefined, task: AiTaskId, provider: AiProviderId) {
  const route = (routing ?? DEFAULT_AI_ROUTING)[task];
  const source = route.provider === provider ? "primary" : route.fallbackProvider === provider ? "fallback" : null;
  const modelId = source === "primary" ? route.modelId.trim() : source === "fallback" ? route.fallbackModelId.trim() : "";
  if (!source) return { ok: false as const, message: "هذا المزود غير مربوط بالمهمة المحددة. عدّل توجيه المهمة في الإعدادات." };
  if (!modelId) return { ok: false as const, message: "لم يُحفظ معرّف موديل لهذه المهمة والمزود. أضفه من الإعدادات أولًا." };
  if (modelId.length > 160) return { ok: false as const, message: "معرّف الموديل المحفوظ يتجاوز الحد المسموح؛ صحّحه في الإعدادات." };
  return { ok: true as const, modelId, source };
}

function objectRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function generatedText(provider: AiProviderId, payload: Record<string, unknown>): string {
  if (provider === "gemini") {
    const candidates = Array.isArray(payload.candidates) ? payload.candidates : [];
    const content = objectRecord(objectRecord(candidates[0])?.content);
    const parts = Array.isArray(content?.parts) ? content.parts : [];
    return parts.map(objectRecord).map(part => typeof part?.text === "string" ? part.text : "").join("").trim();
  }
  if (provider === "openai") {
    const output = Array.isArray(payload.output) ? payload.output : [];
    return output.flatMap(item => {
      const message = objectRecord(item);
      const content = Array.isArray(message?.content) ? message.content : [];
      return content.map(objectRecord).filter(part => part?.type === "output_text").map(part => typeof part?.text === "string" ? part.text : "");
    }).join("").trim();
  }
  const choices = Array.isArray(payload.choices) ? payload.choices : [];
  const message = objectRecord(objectRecord(choices[0])?.message);
  return typeof message?.content === "string" ? message.content.trim() : "";
}

export async function runAiProviderGenerationTest(provider: AiProviderId, modelId: string, secret: string, request: typeof fetch = fetch): Promise<GenerationTestResult> {
  const prompt = "Reply with one word: OK.";
  const endpoint = provider === "gemini"
    ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`
    : provider === "openai"
      ? "https://api.openai.com/v1/responses"
      : provider === "groq"
        ? "https://api.groq.com/openai/v1/chat/completions"
        : provider === "openrouter"
          ? "https://openrouter.ai/api/v1/chat/completions"
          : "https://api.deepseek.com/chat/completions";
  const headers: Record<string, string> = provider === "gemini"
    ? { "Content-Type": "application/json", "x-goog-api-key": secret }
    : { "Content-Type": "application/json", Authorization: `Bearer ${secret}` };
  const body = provider === "gemini"
    ? { contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 16 } }
    : provider === "openai"
      ? { model: modelId, input: prompt, max_output_tokens: 16 }
      : provider === "groq"
        ? { model: modelId, messages: [{ role: "user", content: prompt }], max_completion_tokens: 16 }
        : { model: modelId, messages: [{ role: "user", content: prompt }], max_tokens: 16 };
  try {
    const response = await request(endpoint, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
      if (response.status === 401) return generationFailure(`رفض ${AI_PROVIDER_LABELS[provider]} المفتاح؛ راجع المفتاح المحفوظ.`);
      if (response.status === 402) return generationFailure("رفض المزود الطلب برمز 402؛ قد يرتبط ذلك برصيد أو قيد حساب. لم نعرض تفاصيل الرد.");
      if (response.status === 403) return generationFailure(`رفض ${AI_PROVIDER_LABELS[provider]} الطلب بسبب صلاحية أو قيد وصول.`);
      if (response.status === 404) return generationFailure(`لم يجد ${AI_PROVIDER_LABELS[provider]} الموديل أو المسار المطلوب؛ راجع معرّف الموديل في الإعدادات.`);
      if (response.status === 429) return generationFailure(`رفض ${AI_PROVIDER_LABELS[provider]} الطلب بسبب حدّ الاستخدام؛ لم تتم إعادة المحاولة.`);
      return generationFailure(`فشل طلب ${AI_PROVIDER_LABELS[provider]} برمز HTTP ${response.status}. لم نعرض جسم الرد.`);
    }
    let payload: unknown;
    try { payload = await response.json(); } catch { return generationFailure(`أعاد ${AI_PROVIDER_LABELS[provider]} ردًا غير مفهوم؛ لم نعتبر الاختبار ناجحًا.`); }
    const record = objectRecord(payload);
    if (!record || !generatedText(provider, record)) return generationFailure(`وصل رد ناجح من ${AI_PROVIDER_LABELS[provider]} لكن لم يظهر نص توليد صالح؛ لم نعتبر الاختبار ناجحًا.`);
    const rawModel = provider === "gemini" ? record.modelVersion : record.model;
    const modelReported = typeof rawModel === "string" && rawModel.trim() ? rawModel.trim().slice(0, 160) : null;
    return { ok: true, message: `نجح اختبار التوليد الصغير مع ${AI_PROVIDER_LABELS[provider]}. لم نحتفظ بالنص المُولّد.`, modelReported };
  } catch {
    return generationFailure(`تعذر الاتصال بـ${AI_PROVIDER_LABELS[provider]} أو انتهت مهلة الاختبار. لم تتم إعادة المحاولة.`);
  }
}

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
        if ((AI_PROVIDER_IDS as readonly string[]).includes(input.service)) {
          const provider = input.service as AiProviderId;
          const result = await checkAiProviderKey(provider, secret);
          if (!result.ok) return result;
          return verified(`${AI_PROVIDER_LABELS[provider]} — استجاب فحص القراءة بنجاح`);
        }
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
    testGeneration: ownerOnly.input(z.object({ service: z.enum(AI_PROVIDER_IDS), task: z.enum(AI_TASK_IDS) }).strict()).mutation(async ({ ctx, input }) => {
      const ws = await repository.read(ctx.user.openId);
      if (ws.settings.emergencyStop) return generationFailure("الإيقاف الطارئ مفعّل؛ لم يُرسل أي طلب إلى مزود الذكاء الاصطناعي.");
      const provider = input.service as AiProviderId;
      const selected = resolveAiTaskModel(ws.settings.aiRouting, input.task, provider);
      if (!selected.ok) return generationFailure(selected.message);
      const saved = ws.connectData?.[provider];
      if (!saved?.secretCipher) return generationFailure(`لا يوجد مفتاح مشفّر محفوظ لـ${AI_PROVIDER_LABELS[provider]}. احفظ المفتاح أولًا.`);
      let secret: string;
      try { secret = dec(saved.secretCipher, ctx.user.openId, provider); } catch { return generationFailure("تعذر فك المفتاح المشفّر؛ احفظ مفتاح المزود من جديد."); }
      return runAiProviderGenerationTest(provider, selected.modelId, secret);
    }),
  });
}
export const connectRouter = createConnectRouter();
