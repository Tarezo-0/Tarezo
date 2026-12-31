import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import type { Workspace } from "../shared/tarezo";
import { ensurePipData, generateEpisode, type PipData, type PipEpisodeStatus } from "../shared/pippost";
import { ENV } from "./_core/env";
import { protectedProcedure, router } from "./_core/trpc";
import { storageGetSignedUrl, storagePutPrivate } from "./storage";
import { requireSecondFactor } from "./security";
import { databaseWorkspaceRepository, type WorkspaceRepository } from "./tarezo";

const identifier = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);
const statuses: PipEpisodeStatus[] = ["planned", "prompts-ready", "awaiting-generation", "scenes-uploaded", "quality-check", "ready-to-publish", "published"];
export const pipCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("pipSetStatus"), episodeId: identifier, status: z.enum(statuses as [PipEpisodeStatus, ...PipEpisodeStatus[]]) }).strict(),
  z.object({ type: z.literal("pipMarkSceneUploaded"), episodeId: identifier, sceneId: identifier, fileName: z.string().trim().min(1).max(200) }).strict(),
  z.object({ type: z.literal("pipSaveQuality"), episodeId: identifier, quality: z.object({ colors: z.boolean(), sock: z.boolean(), noText: z.boolean(), noLimbs: z.boolean(), noWatermark: z.boolean(), aspect: z.boolean() }).strict(), madeForKids: z.enum(["yes", "no"]) }).strict(),
  z.object({ type: z.literal("pipSavePublish"), episodeId: identifier, publishedUrl: z.string().trim().max(500), views: z.number().int().min(0).max(1_000_000_000) }).strict(),
  z.object({ type: z.literal("pipGenerateEpisode"), seed: z.number().int().min(0).max(1_000_000) }).strict(),
  z.object({ type: z.literal("pipSaveTool"), id: identifier.optional(), name: z.string().trim().min(1).max(120), freeLimit: z.string().trim().max(300), watermark: z.string().trim().max(200), referenceImage: z.string().trim().max(200), url: z.string().trim().max(500), verified: z.boolean() }).strict(),
]);
export type PipCommand = z.infer<typeof pipCommandSchema>;
const fail = (code: "BAD_REQUEST" | "NOT_FOUND" | "CONFLICT" | "PRECONDITION_FAILED", message: string): never => { throw new TRPCError({ code, message }); };
const MAX_EPISODES = 200, MAX_TOOLS = 100;

export function applyPipCommand(current: Workspace, command: PipCommand): Workspace {
  const state = structuredClone(current);
  const time = new Date().toISOString();
  const pip: PipData = ensurePipData(state.pipData);
  const activity = (title: string, detail: string, type: "info" | "success" | "warning" = "info") => {
    state.activity.unshift({ id: randomUUID(), title, detail, type, createdAt: time });
    state.activity = state.activity.slice(0, 500);
  };
  const episode = (id: string) => pip.episodes.find(e => e.id === id) ?? fail("NOT_FOUND", "الحلقة غير موجودة");
  const blocked = () => { if (state.settings.emergencyStop) fail("PRECONDITION_FAILED", "الإيقاف الطارئ مفعّل؛ توقف كل إنتاج Pip Post"); };

  switch (command.type) {
    case "pipSetStatus": {
      blocked();
      const e = episode(command.episodeId);
      e.status = command.status; e.updatedAt = time;
      activity("تغيّرت حالة حلقة Pip Post", `الحلقة ${e.number} «${e.title}» أصبحت: ${command.status}.`);
      break;
    }
    case "pipMarkSceneUploaded": {
      blocked();
      const e = episode(command.episodeId);
      const s = e.scenes.find(item => item.id === command.sceneId) ?? fail("NOT_FOUND", "المشهد غير موجود");
      s.uploaded = true; s.fileName = command.fileName; e.updatedAt = time;
      const all = e.scenes.length > 0 && e.scenes.every(item => item.uploaded);
      if (all) e.status = "quality-check";
      else if (e.status === "planned" || e.status === "prompts-ready") e.status = "awaiting-generation";
      activity("رُفع مشهد", `الحلقة ${e.number} — المشهد ${s.order}: ${command.fileName}.${all ? " اكتملت المشاهد؛ انتقلت الحلقة لفحص الجودة." : ""}`);
      break;
    }
    case "pipSaveQuality": {
      blocked();
      const e = episode(command.episodeId);
      e.quality = { ...command.quality }; e.madeForKids = command.madeForKids; e.updatedAt = time;
      const all = Object.values(e.quality).every(Boolean);
      if (all) e.status = "ready-to-publish";
      activity("حُفظ فحص الجودة", `الحلقة ${e.number} — اكتمال الفحص: ${all ? "نعم" : "لا"}. تصنيف مصنوع للأطفال: ${command.madeForKids}.`, all ? "success" : "warning");
      break;
    }
    case "pipSavePublish": {
      const e = episode(command.episodeId);
      e.publishedUrl = command.publishedUrl; e.views = command.views; e.updatedAt = time;
      if (command.publishedUrl && e.status === "ready-to-publish") e.status = "published";
      activity("حُفظت بيانات النشر", `الحلقة ${e.number} — الرابط: ${command.publishedUrl || "فارغ"}، المشاهدات: ${command.views}.`);
      break;
    }
    case "pipGenerateEpisode": {
      blocked();
      if (pip.episodes.length >= MAX_EPISODES) fail("PRECONDITION_FAILED", "وصلت حلقات Pip Post إلى الحد المسموح");
      const e = generateEpisode(pip.episodes, command.seed);
      pip.episodes.push(e);
      activity("وُلّدت حلقة Pip Post جديدة", `الحلقة ${e.number}: مستلم «${e.recipient}» وطرد «${e.pkg}» دون تكرار سابقين.`);
      break;
    }
    case "pipSaveTool": {
      if (command.id) {
        const idx = pip.tools.findIndex(t => t.id === command.id);
        if (idx < 0) fail("NOT_FOUND", "الأداة غير موجودة");
        pip.tools[idx] = { id: command.id, name: command.name, freeLimit: command.freeLimit, watermark: command.watermark, referenceImage: command.referenceImage, url: command.url, verified: command.verified };
      } else {
        if (pip.tools.length >= MAX_TOOLS) fail("PRECONDITION_FAILED", "وصل سجل الأدوات إلى الحد المسموح");
        pip.tools.unshift({ id: randomUUID(), name: command.name, freeLimit: command.freeLimit, watermark: command.watermark, referenceImage: command.referenceImage, url: command.url, verified: command.verified });
      }
      activity("حُفظت أداة مجانية", `${command.name} — متحقق منه: ${command.verified ? "نعم" : "لا"}.`);
      break;
    }
  }
  state.pipData = pip;
  state.revision++;
  if (Buffer.byteLength(JSON.stringify(state), "utf8") > 4_000_000) fail("PRECONDITION_FAILED", "تجاوزت مساحة العمل حد التخزين لهذه النسخة");
  return state;
}

const ownerOnly = protectedProcedure.use(async ({ ctx, next }) => {
  if (!ENV.ownerOpenId || !ctx.user || ctx.user.openId !== ENV.ownerOpenId) throw new TRPCError({ code: "FORBIDDEN", message: "هذه المساحة خاصة بمالك المشروع فقط" });
  await requireSecondFactor(ctx.req, ctx.user);
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export function createPipRouter(repository: WorkspaceRepository = databaseWorkspaceRepository) {
  const upload = z.object({ episodeId: identifier, sceneId: identifier, fileName: z.string().trim().min(1).max(200), contentType: z.enum(["video/mp4", "video/webm", "video/quicktime"]), dataBase64: z.string().min(16).max(30_000_000) }).strict();
  return router({
    command: ownerOnly.input(pipCommandSchema).mutation(async ({ ctx, input }) => {
      return repository.mutate(ctx.user.openId, current => applyPipCommand(current, input));
    }),
    uploadScene: ownerOnly.input(upload).mutation(async ({ ctx, input }) => {
      const ws = await repository.read(ctx.user.openId);
      if (ws.settings.emergencyStop) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "الإيقاف الطارئ مفعّل؛ الرفع متوقف" });
      const bytes = Buffer.from(input.dataBase64, "base64");
      if (bytes.length < 8 || bytes.length > 20_000_000) throw new TRPCError({ code: "BAD_REQUEST", message: "حجم ملف المشهد غير صالح" });
      const ext = input.contentType === "video/webm" ? "webm" : input.contentType === "video/quicktime" ? "mov" : "mp4";
      const safe = input.fileName.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120);
      const key = `pip/episodes/${input.episodeId}/scenes/${input.sceneId}-${safe}.${ext}`;
      const stored = await storagePutPrivate(key, bytes, input.contentType);
      const cmd: PipCommand = { type: "pipMarkSceneUploaded", episodeId: input.episodeId, sceneId: input.sceneId, fileName: safe };
      await repository.command(ctx.user.openId, cmd as never);
      return { key: stored.key };
    }),
    referenceUrl: ownerOnly.query(async () => {
      try { return { url: await storageGetSignedUrl("private/IMG-20261229-WA1076_6ac68fff.jpg", 300) }; }
      catch { return { url: "" }; }
    }),
  });
}
export const pipRouter = createPipRouter();
