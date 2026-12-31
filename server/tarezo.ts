import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { tarezoWorkspaces } from "../drizzle/schema";
import { initialWorkspace, makeNodes, type Approval, type Workspace } from "../shared/tarezo";
import { runWorkflow, type ConnectionState, type Execution, type ServiceId } from "../shared/tarezo";
import { AI_PROVIDER_IDS } from "../shared/ai-routing";
import { ENV } from "./_core/env";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { databaseSecurityRepository, requireSecondFactor, type SecurityRepository } from "./security";

const category = z.enum(["content", "books", "kids", "fashion"]);
const identifier = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/, "معرّف غير صالح");
const shortText = (max: number) => z.string().trim().min(1).max(max);
const clockTime = z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "وقت غير صالح");
const dateOnly = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "تاريخ غير صالح").refine(value => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "تاريخ غير صالح");
const listText = (maxItems: number, maxLength: number) => z.array(z.string().trim().min(1).max(maxLength)).max(maxItems);
const nodeSchema = z.object({
  id: identifier,
  type: z.enum(["trigger", "research", "agent", "review", "publish", "condition", "set", "note"]),
  label: shortText(100),
  description: z.string().trim().max(1500),
  config: z.record(z.string().trim().min(1).max(60), z.string().trim().max(500)).refine(value => Object.keys(value).length <= 20, "إعدادات العقدة تتجاوز الحد").optional(),
  connectionId: z.enum(["whatsapp", "n8n", "ollama", "youtube", "kdp", "gumroad", "printful", "etsy"]).optional(),
  enabled: z.boolean().optional(),
}).strict();
const timingEntrySchema = z.object({
  id: identifier,
  day: shortText(40),
  market: shortText(80),
  marketTime: clockTime,
  moroccoTime: clockTime,
  contentType: shortText(160),
  sourceNote: z.string().trim().max(500),
}).strict();
const aiTaskRouteSchema = z.object({
  provider: z.enum(AI_PROVIDER_IDS),
  modelId: z.string().trim().max(160),
  fallbackProvider: z.enum(AI_PROVIDER_IDS),
  fallbackModelId: z.string().trim().max(160),
}).strict();
const aiRoutingSchema = z.object({
  pipScenario: aiTaskRouteSchema,
  books: aiTaskRouteSchema,
  quickTasks: aiTaskRouteSchema,
}).strict();

/** Exact architecture.md fields: unknown fields are rejected, not silently stripped. */
export const commandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("createProject"), title: shortText(120), category, description: z.string().trim().max(2000) }).strict(),
  z.object({ type: z.literal("createWorkflow"), name: shortText(120), category }).strict(),
  z.object({ type: z.literal("saveWorkflow"), id: identifier, name: shortText(120), nodes: z.array(nodeSchema).min(1).max(40).refine(nodes => new Set(nodes.map(node => node.id)).size === nodes.length, "معرّفات العقد يجب أن تكون فريدة") }).strict(),
  z.object({ type: z.literal("toggleWorkflow"), id: identifier }).strict(),
  z.object({ type: z.literal("requestRun"), id: identifier }).strict(),
  z.object({ type: z.literal("decideApproval"), id: identifier, decision: z.enum(["approved", "rejected"]) }).strict(),
  z.object({ type: z.literal("setEmergency"), enabled: z.boolean() }).strict(),
  z.object({ type: z.literal("saveSettings"), ownerPhone: z.string().trim().max(16).refine(phone => phone === "" || /^\+[1-9]\d{7,14}$/.test(phone), "استخدم رقمًا دوليًا يبدأ بـ + أو اتركه فارغًا"), dailyBudget: z.number().finite().min(0).max(1_000_000_000), aiRouting: aiRoutingSchema.optional() }).strict(),
  z.object({ type: z.literal("createDraft"), projectId: identifier, kind: shortText(80), brief: shortText(4000) }).strict(),
  z.object({ type: z.literal("saveBook"), id: identifier, subtitle: z.string().trim().max(300), chapters: z.array(z.object({ id: identifier, heading: shortText(160), body: z.string().trim().max(20000) }).strict()).min(1).max(60).refine(chapters => new Set(chapters.map(chapter => chapter.id)).size === chapters.length, "معرّفات الفصول يجب أن تكون فريدة") }).strict(),
  z.object({ type: z.literal("createTimingPlan"), title: shortText(160), weekStart: dateOnly, entries: z.array(timingEntrySchema).min(1).max(14).refine(entries => new Set(entries.map(entry => entry.id)).size === entries.length, "معرّفات عناصر الجدول يجب أن تكون فريدة") }).strict(),
  z.object({ type: z.literal("decideTimingPlan"), id: identifier, decision: z.enum(["approved", "rejected"]), removeEntryIds: z.array(identifier).max(14).refine(ids => new Set(ids).size === ids.length, "معرّفات العناصر المحذوفة يجب أن تكون فريدة").default([]) }).strict(),
  z.object({ type: z.literal("saveTaskState"), id: identifier.optional(), code: shortText(40), title: shortText(160), market: z.string().trim().max(80), language: z.string().trim().max(80), platform: z.string().trim().max(80), stage: shortText(120), primaryAgent: shortText(80), backupOne: z.string().trim().max(80), backupTwo: z.string().trim().max(80), attempts: z.number().int().min(0).max(100), maxAttempts: z.number().int().min(1).max(100), completed: listText(30, 300), outputs: listText(30, 300), remaining: listText(30, 300), errors: listText(20, 500), decisionNeeded: z.string().trim().max(1000).optional() }).strict().refine(value => value.attempts <= value.maxAttempts, "المحاولات المستعملة تتجاوز الحد الأقصى"),
  z.object({ type: z.literal("setConnectionStatus"), serviceId: z.enum(["whatsapp", "n8n", "ollama", "youtube", "kdp", "gumroad", "printful", "etsy"]), status: z.enum(["not-connected", "planned", "blocked"]) }).strict(),
  z.object({ type: z.literal("checkConnection"), serviceId: z.enum(["whatsapp", "n8n", "ollama", "youtube", "kdp", "gumroad", "printful", "etsy"]) }).strict(),
]);
export type TarezoCommand = z.infer<typeof commandSchema>;

const LIMITS = { projects: 500, workflows: 500, approvals: 2000, artifacts: 1000, activity: 500, timingPlans: 200, taskStates: 200, stateBytes: 4_000_000 } as const;
const LIMITS_WITH_EXECUTIONS = { ...LIMITS, executions: 200 } as const;
const SERVICE_NAMES: Record<ServiceId, string> = { whatsapp: "WhatsApp", n8n: "n8n Community", ollama: "Ollama", youtube: "YouTube", kdp: "Amazon KDP", gumroad: "Gumroad", printful: "Printful", etsy: "Etsy" };
const fail = (code: "BAD_REQUEST" | "NOT_FOUND" | "CONFLICT" | "PRECONDITION_FAILED", message: string): never => { throw new TRPCError({ code, message }); };
const ensureRoom = (count: number, max: number) => {
  if (count >= max) fail("PRECONDITION_FAILED", "وصلت مساحة العمل إلى الحد المسموح لهذه البيانات");
};
const requireRunning = (state: Workspace) => {
  if (state.settings.emergencyStop) fail("PRECONDITION_FAILED", "الإيقاف الطارئ مفعّل؛ لا يمكن تنفيذ أو اعتماد هذا الطلب");
};

const isBookKind = (kind: string) => /كتاب|رواية/.test(kind);
const renderBook = (title: string, subtitle: string, brief: string, chapters: { heading: string; body: string }[]) => [
  title,
  subtitle,
  "مصدر هذا المخطوط: هيكل تحريري من موجز المالك (template) — يحتاج كتابة بشرية كاملة قبل النشر أو البيع.",
  `موجز المالك: ${brief}`,
  "",
  ...chapters.flatMap((chapter, index) => [`الفصل ${index + 1}: ${chapter.heading}`, chapter.body, ""]),
  "قائمة مراجعة قبل أي نشر:",
  "- راجع كل فصل لغويًا وموضوعيًا، وأكمل النصوص الناقصة بأسلوبك الخاص.",
  "- تحقق من ملكية المصادر أو ترخيصها، ومن إفصاحات المنصة عن المحتوى المولّد عند انطباقها.",
  "- جهّز ملفًا نهائيًا (مثل PDF/EPUB) بعد اكتمال النص، ثم انشر يدويًا بعد التحقق من أهلية المنصة ووسيلة السحب.",
].join("\n");
const starterChapters = (brief: string) => [
  { heading: "الفكرة والجمهور", body: `من موجز المالك: ${brief}\n\nاكتب هنا الفكرة الأصلية في فقرة واضحة، والجمهور المقصود، والوعد الأساسي الذي يقدمه الكتاب لقارئه. احذف هذا التوجيه عندما تكتب نصك الخاص.` },
  { heading: "الهيكل وخطة الفصول", body: "اكتب هنا خطة الفصول واحدًا تلو الآخر: عنوان كل فصل، وسؤالًا واحدًا يجيب عنه، ونقطة التحول فيه. احرص أن يبني كل فصل على الذي قبله." },
  { heading: "الكتابة الأولى", body: "اكتب هنا النص الأولي لفصولك بأسلوبك الخاص. لا تلصق نصًا مولّدًا دون مراجعة وتحرير كاملين؛ الجودة والملكية مسؤوليتك قبل النشر." },
  { heading: "المراجعة والحقوق", body: "راجع هنا الدقة واللغة والاتساق، وتحقق من ملكية كل مصدر أو ترخيصه، وسجّل أي اقتباس أو محتوى لطرف ثالث تحتاج إذنه." },
  { heading: "التجهيز والإطلاق", body: "بعد اكتمال النص: جهّز الملف النهائي، وراجع الغلاف والبيانات الوصفية، وتحقق من أهلية منصة البيع ووسيلة السحب ورسومها قبل أي نشر." },
].map(chapter => ({ id: randomUUID(), ...chapter }));

/** Pure local domain transition. No network calls, AI, publishing, spending or workers. */
export function applyCommand(current: Workspace, command: TarezoCommand): Workspace {
  const state = structuredClone(current);
  const time = new Date().toISOString();
  const activity = (title: string, detail: string, type: "info" | "success" | "warning" = "info") => {
    state.activity.unshift({ id: randomUUID(), title, detail, type, createdAt: time });
    state.activity = state.activity.slice(0, LIMITS.activity);
  };
  const workflow = (id: string) => state.workflows.find(item => item.id === id) ?? fail("NOT_FOUND", "سير العمل غير موجود");
  const project = (id: string) => state.projects.find(item => item.id === id) ?? fail("NOT_FOUND", "المشروع غير موجود");
  const staleApprovals = (id: string) => {
    let count = 0;
    for (const approval of state.approvals) {
      if (approval.workflowId === id && approval.status === "pending") {
        approval.status = "stale";
        approval.decidedAt = time;
        count++;
      }
    }
    return count;
  };
  const addApproval = (approval: Omit<Approval, "id" | "status" | "cost" | "createdAt">) => {
    ensureRoom(state.approvals.length, LIMITS.approvals);
    state.approvals.unshift({ ...approval, id: randomUUID(), status: "pending", cost: 0, createdAt: time });
  };

  switch (command.type) {
    case "createProject": {
      ensureRoom(state.projects.length, LIMITS.projects);
      state.projects.unshift({ id: randomUUID(), title: command.title, category: command.category, description: command.description, status: "planning", progress: 0, createdAt: time });
      activity("مشروع جديد", `أضيف المشروع «${command.title}» للتخطيط. لم يبدأ إنتاج أو نشر خارجي.`);
      break;
    }
    case "createWorkflow": {
      ensureRoom(state.workflows.length, LIMITS.workflows);
      state.workflows.unshift({ id: randomUUID(), name: command.name, category: command.category, enabled: false, version: 1, nodes: makeNodes(), runs: 0, updatedAt: time });
      activity("سير عمل جديد", `أضيف «${command.name}» كمسار يدوي غير مرتبط بتكاملات خارجية.`);
      break;
    }
    case "saveWorkflow": {
      const flow = workflow(command.id);
      flow.name = command.name;
      flow.nodes = structuredClone(command.nodes);
      flow.version++;
      flow.updatedAt = time;
      flow.sample = false;
      const stale = staleApprovals(flow.id);
      activity("حُفظ سير العمل", `الإصدار ${flow.version} من «${flow.name}». أُبطلت ${stale} موافقة معلّقة على الإصدار السابق.`);
      break;
    }
    case "toggleWorkflow": {
      const flow = workflow(command.id);
      if (!flow.enabled) requireRunning(state);
      flow.enabled = !flow.enabled;
      // Changing readiness is also an edit: old requests must not survive a pause/resume.
      flow.version++;
      flow.updatedAt = time;
      const stale = staleApprovals(flow.id);
      activity(flow.enabled ? "فُعّل سير العمل" : "أُوقف سير العمل", `«${flow.name}»: الإصدار ${flow.version}؛ أُبطلت ${stale} موافقة معلّقة. التفعيل لا يشغّل جدولة أو تكاملًا خارجيًا.`);
      break;
    }
    case "requestRun": {
      requireRunning(state);
      const flow = workflow(command.id);
      if (state.approvals.some(item => item.kind === "run" && item.workflowId === flow.id && item.workflowVersion === flow.version && item.status === "pending")) {
        fail("CONFLICT", "يوجد طلب مراجعة معلّق لهذا الإصدار من سير العمل");
      }
      // Manual validation is allowed even for a disabled workflow; enabled is not a scheduler.
      addApproval({ title: `فحص داخلي: ${flow.name}`, description: "طلب مراجعة لفحص بنية المسار محليًا فقط. لا توليد بالذكاء الاصطناعي ولا نشر أو إرسال أو إنفاق.", kind: "run", workflowId: flow.id, workflowVersion: flow.version });
      activity("طلب تشغيل للمراجعة", `«${flow.name}» — الإصدار ${flow.version}. لم يُنفّذ أي إجراء بعد.`);
      break;
    }
    case "createDraft": {
      requireRunning(state);
      const target = project(command.projectId);
      addApproval({ title: `قالب مسودة: ${target.title}`, description: "إنشاء قالب تحريري داخلي بعد موافقتك فقط؛ مصدره template وليس نموذج ذكاء اصطناعي.", kind: "draft", projectId: target.id, draftKind: command.kind, brief: command.brief });
      activity("طلب مسودة للمراجعة", `طلب «${command.kind}» للمشروع «${target.title}». لم تُنشأ مسودة بعد.`);
      break;
    }
    case "decideApproval": {
      const approval = state.approvals.find(item => item.id === command.id) ?? fail("NOT_FOUND", "طلب الموافقة غير موجود");
      if (approval.status !== "pending") fail("CONFLICT", "هذا الطلب حُسم أو أصبح قديمًا؛ لا يمكن استهلاكه مرة أخرى");
      if (command.decision === "rejected") {
        approval.status = "rejected";
        approval.decidedAt = time;
        activity("رُفض الطلب", approval.title, "warning");
        break;
      }
      // Check emergency inside the same transaction as the execution and consumption.
      requireRunning(state);
      if (approval.kind === "run") {
        const flow = workflow(approval.workflowId ?? "");
        if (flow.version !== approval.workflowVersion) fail("CONFLICT", "تغيّر إصدار المسار؛ أرسل طلب مراجعة جديدًا");
        flow.runs++;
        state.executions ??= [];
        const result = runWorkflow(flow.nodes, state.connections ?? []);
        const execution: Execution = { id: randomUUID(), workflowId: flow.id, workflowVersion: flow.version, status: result.status, steps: result.steps, createdAt: time };
        state.executions.unshift(execution);
        state.executions = state.executions.slice(0, LIMITS_WITH_EXECUTIONS.executions);
        staleApprovals(flow.id);
        const statusText = result.status === "completed" ? "اكتمل المسار داخليًا" : result.status === "halted" ? "توقف المسار عند شرط" : "توقف المسار عند عقدة غير مربوطة";
        activity("اكتمل التنفيذ الداخلي", `«${flow.name}» — الإصدار ${flow.version}، ${flow.nodes.length} عقدة. ${statusText}. سُجل التنفيذ في سير العمل. لا اتصال AI أو تنفيذ خارجي أو نشر أو إنفاق.`, "success");
      } else {
        const target = project(approval.projectId ?? "");
        ensureRoom(state.artifacts.length, LIMITS.artifacts);
        if (isBookKind(approval.draftKind ?? "") && target.category === "books") {
          const chapters = starterChapters(approval.brief ?? "");
          state.artifacts.unshift({
            id: randomUUID(), title: `${approval.draftKind ?? "كتاب"} — ${target.title}`,
            content: renderBook(target.title, "", approval.brief ?? "", chapters),
            projectId: target.id, kind: approval.draftKind ?? "كتاب", createdAt: time, source: "template",
            book: { subtitle: "", brief: approval.brief ?? "", chapters, version: 1, updatedAt: time },
          });
          activity("أُنشئ مخطوط كتاب", `«${approval.title}» — هيكل تحريري قابل للتحرير من موجز المالك؛ يحتاج كتابة بشرية كاملة قبل النشر.`, "success");
          approval.status = "approved";
          approval.decidedAt = time;
          break;
        }
        state.artifacts.unshift({
          id: randomUUID(), title: `${approval.draftKind ?? "مسودة"} — ${target.title}`,
          content: [
            "قالب تحريري داخلي — المصدر: template",
            "هذا مخطط ثابت للمراجعة البشرية، وليس محتوى مولدًا بالذكاء الاصطناعي ولا مادة منشورة.",
            `المشروع: ${target.title}`,
            `نوع المسودة: ${approval.draftKind ?? "مسودة"}`,
            `موجز المالك: ${approval.brief ?? ""}`,
            "\n1. حدّد الفكرة الأصلية والجمهور والهدف.",
            "2. اكتب هيكل المحتوى والمسودة الأصلية يدويًا.",
            "3. تحقّق من ملكية المصادر أو ترخيصها، وراجع الدقة واللغة.",
            target.category === "kids" ? "4. راجع العمر المناسب وسلامة الأطفال والخصوصية مع شخص مختص قبل الإنتاج." : "4. راجع المحتوى والتصميم وحقوق الاستخدام بشريًا.",
            "5. الإنتاج والنشر والإرسال خارج Tarezo غير متصلين في هذه النسخة، ويحتاجان إعدادًا وموافقة منفصلين.",
          ].join("\n"),
          projectId: target.id, kind: approval.draftKind ?? "مسودة", createdAt: time, source: "template",
        });
        activity("أُنشئ قالب داخلي", `«${approval.title}» — المصدر template؛ ليس توليد AI أو إنتاجًا أو نشرًا خارجيًا.`, "success");
      }
      approval.status = "approved";
      approval.decidedAt = time;
      break;
    }
    case "setEmergency": {
      state.settings.emergencyStop = command.enabled;
      activity(command.enabled ? "فُعّل الإيقاف الطارئ" : "رُفع الإيقاف الطارئ", command.enabled ? "الخادم يمنع طلبات التشغيل والمسودات والموافقات التنفيذية. لم تُرسل أوامر لأي نظام خارجي." : "يمكن طلب مراجعات جديدة؛ رفع الإيقاف لا ينفّذ الطلبات تلقائيًا.", command.enabled ? "warning" : "info");
      break;
    }
    case "saveSettings": {
      state.settings.ownerPhone = command.ownerPhone;
      state.settings.dailyBudget = command.dailyBudget;
      if (command.aiRouting) state.settings.aiRouting = structuredClone(command.aiRouting);
      activity("حُفظت الإعدادات", "الرقم والميزانية معلومات تخطيط فقط؛ توزيع الموديلات إعداد محفوظ ولا يشغّل توليدًا أو اتصالًا تلقائيًا.");
      break;
    }
    case "saveBook": {
      requireRunning(state);
      const artifact = state.artifacts.find(item => item.id === command.id) ?? fail("NOT_FOUND", "المخطوط غير موجود");
      const book = artifact.book ?? fail("CONFLICT", "هذا العنصر ليس مخطوط كتاب قابلًا للتحرير داخل Tarezo");
      book.subtitle = command.subtitle;
      book.chapters = structuredClone(command.chapters);
      book.version++;
      book.updatedAt = time;
      artifact.content = renderBook(artifact.title, command.subtitle, book.brief, command.chapters);
      activity("حُفظ مخطوط الكتاب", `«${artifact.title}» — الإصدار ${book.version}، ${command.chapters.length} فصول. الحفظ محلي فقط؛ لا نشر أو بيع تلقائي.`);
      break;
    }
    case "createTimingPlan": {
      requireRunning(state);
      state.timingPlans ??= [];
      ensureRoom(state.timingPlans.length, LIMITS.timingPlans);
      state.timingPlans.unshift({
        id: randomUUID(), title: command.title, weekStart: command.weekStart,
        entries: structuredClone(command.entries), status: "pending", version: 1, createdAt: time,
      });
      activity("أُنشئ جدول أسبوعي مقترح", `«${command.title}» — ${command.entries.length} عناصر بانتظار موافقتك على الحزمة كاملة. لم يُجدوَل أو يُنشر أي شيء خارجيًا.`);
      break;
    }
    case "decideTimingPlan": {
      state.timingPlans ??= [];
      const plan = state.timingPlans.find(item => item.id === command.id) ?? fail("NOT_FOUND", "الجدول الأسبوعي غير موجود");
      if (plan.status !== "pending") fail("CONFLICT", "هذا الجدول حُسم من قبل؛ لا يمكن استهلاكه مرة أخرى");
      if (command.removeEntryIds.length) {
        const known = new Set(plan.entries.map(entry => entry.id));
        if (command.removeEntryIds.some(id => !known.has(id))) fail("BAD_REQUEST", "عنصر محذوف غير موجود في هذا الجدول");
        if (command.removeEntryIds.length >= plan.entries.length && command.decision === "approved") fail("BAD_REQUEST", "لا يمكن اعتماد جدول بعد حذف كل عناصره؛ احذف الجدول كاملًا بالرفض");
        plan.entries = plan.entries.filter(entry => !command.removeEntryIds.includes(entry.id));
        plan.version++;
      }
      if (command.decision === "rejected") {
        plan.status = "rejected";
        plan.decidedAt = time;
        plan.version++;
        activity("رُفض الجدول الأسبوعي", `«${plan.title}» — ${plan.entries.length} عناصر متبقية. لم يُجدوَل أي شيء خارجيًا.`, "warning");
        break;
      }
      requireRunning(state);
      plan.status = "approved";
      plan.decidedAt = time;
      plan.version++;
      activity("اعُتمد الجدول الأسبوعي", `«${plan.title}» — ${plan.entries.length} عناصر. الاعتماد مسجل داخليًا فقط؛ الجدولة تتم يدويًا بأدوات المنصات الرسمية.`, "success");
      break;
    }
    case "saveTaskState": {
      state.taskStates ??= [];
      const existing = command.id ? state.taskStates.find(item => item.id === command.id) : undefined;
      if (command.id && !existing) fail("NOT_FOUND", "ملف الحالة غير موجود");
      if (existing && existing.code !== command.code) fail("CONFLICT", "رقم المهمة لا يتطابق مع ملف الحالة الموجود");
      const duplicate = state.taskStates.find(item => item.code === command.code && item.id !== command.id);
      if (duplicate) fail("CONFLICT", "يوجد ملف حالة آخر بنفس رقم المهمة");
      if (!existing) {
        requireRunning(state);
        ensureRoom(state.taskStates.length, LIMITS.taskStates);
      }
      const record = {
        id: existing?.id ?? randomUUID(), code: command.code, title: command.title,
        market: command.market, language: command.language, platform: command.platform,
        stage: command.stage, primaryAgent: command.primaryAgent, backupOne: command.backupOne,
        backupTwo: command.backupTwo, attempts: command.attempts, maxAttempts: command.maxAttempts,
        completed: [...command.completed], outputs: [...command.outputs],
        remaining: [...command.remaining], errors: [...command.errors],
        ...(command.decisionNeeded ? { decisionNeeded: command.decisionNeeded } : {}),
        updatedAt: time,
      };
      if (existing) {
        state.taskStates = state.taskStates.map(item => item.id === existing.id ? record : item);
      } else {
        state.taskStates.unshift(record);
      }
      activity(existing ? "حُدّث ملف حالة مهمة" : "أُنشئ ملف حالة مهمة", `المهمة ${command.code} — المرحلة: ${command.stage}. المحاولات ${command.attempts}/${command.maxAttempts}.`);
      break;
    }
    case "setConnectionStatus": {
      state.connections ??= [];
      const record: ConnectionState = { serviceId: command.serviceId, status: command.status, updatedAt: time };
      const index = state.connections.findIndex(item => item.serviceId === command.serviceId);
      if (index >= 0) state.connections[index] = record; else state.connections.unshift(record);
      const statusText = command.status === "planned" ? "مخطط للربط" : command.status === "blocked" ? "محظور بانتظار مراجعة" : "غير متصل";
      activity("حُدّثت حالة تكامل", `${SERVICE_NAMES[command.serviceId]}: ${statusText}. لا اتصال شبكي ولم تُحفظ أي مفاتيح.`);
      break;
    }
    case "checkConnection": {
      requireRunning(state);
      const current = (state.connections ?? []).find(item => item.serviceId === command.serviceId);
      const statusText = !current || current.status === "not-connected" ? "غير متصل" : current.status === "planned" ? "مخطط للربط" : "محظور بانتظار مراجعة";
      activity("فحص داخلي لتكامل", `${SERVICE_NAMES[command.serviceId]}: ${statusText}. فحص داخلي فقط؛ لا اتصال شبكي ولا مفاتيح.`);
      break;
    }
  }
  if (!Number.isSafeInteger(state.revision) || state.revision >= 2_147_483_647) fail("PRECONDITION_FAILED", "بلغت مساحة العمل حد الإصدارات");
  state.revision++;
  if (Buffer.byteLength(JSON.stringify(state), "utf8") > LIMITS.stateBytes) fail("PRECONDITION_FAILED", "تجاوزت مساحة العمل حد التخزين لهذه النسخة");
  return state;
}

export interface WorkspaceRepository {
  read(ownerOpenId: string): Promise<Workspace>;
  command(ownerOpenId: string, input: TarezoCommand): Promise<Workspace>;
  mutate(ownerOpenId: string, transition: (current: Workspace) => Workspace): Promise<Workspace>;
}

class RevisionConflict extends Error {}
const isRetryableRollback = (error: unknown): boolean => {
  if (error instanceof RevisionConflict) return true;
  let current: unknown = error;
  for (let depth = 0; depth < 6 && current && typeof current === "object"; depth++) {
    const item = current as { code?: string; errno?: number; cause?: unknown };
    // Known rollback conflicts only. Never retry a lost connection / uncertain COMMIT.
    if (["ER_LOCK_DEADLOCK", "ER_LOCK_WAIT_TIMEOUT"].includes(item.code ?? "") || [1205, 1213, 9007, 8028].includes(item.errno ?? 0)) return true;
    current = item.cause;
  }
  return false;
};
const unavailable = () => new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "تعذّر الوصول إلى التخزين الدائم؛ لم يُرجع الخادم نجاحًا وهميًا" });

export const databaseWorkspaceRepository: WorkspaceRepository = {
  async read(ownerOpenId) {
    const db = await getDb();
    if (!db) throw unavailable();
    try {
      const [row] = await db.select().from(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, ownerOpenId)).limit(1);
      if (!row) return initialWorkspace(); // Deliberately no first-read writes.
      if (row.ownerOpenId !== ownerOpenId || row.state.revision !== row.revision) throw unavailable();
      return row.state;
    } catch {
      throw unavailable();
    }
  },
  async command(ownerOpenId, input) {
    return databaseWorkspaceRepository.mutate(ownerOpenId, current => applyCommand(current, input));
  },
  async mutate(ownerOpenId, transition) {
    const db = await getDb();
    if (!db) throw unavailable();
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await db.transaction(async tx => {
          // The unique key serializes both first-create races and existing-row mutations.
          // This initialization rolls back if domain validation fails; queries never seed.
          await tx.insert(tarezoWorkspaces).values({ ownerOpenId, state: initialWorkspace(), revision: 0 }).onDuplicateKeyUpdate({ set: { ownerOpenId: sql`${tarezoWorkspaces.ownerOpenId}` } });
          const [row] = await tx.select().from(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, ownerOpenId)).limit(1).for("update");
          if (!row || row.ownerOpenId !== ownerOpenId || row.state.revision !== row.revision) throw unavailable();
          const next = transition(row.state);
          const result = await tx.update(tarezoWorkspaces).set({ state: next, revision: next.revision, updatedAt: new Date() }).where(and(eq(tarezoWorkspaces.id, row.id), eq(tarezoWorkspaces.ownerOpenId, ownerOpenId), eq(tarezoWorkspaces.revision, row.revision)));
          if (result[0].affectedRows !== 1) throw new RevisionConflict();
          return next;
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        if (!isRetryableRollback(error)) throw unavailable();
        if (attempt === 4) throw new TRPCError({ code: "CONFLICT", message: "تعارضت تحديثات متزامنة؛ حدّث الصفحة وأعد المحاولة" });
        await new Promise(resolve => setTimeout(resolve, 10 * (attempt + 1) + Math.floor(Math.random() * 15)));
      }
    }
    throw unavailable();
  },
};

/** Bounded single-owner, per-process best-effort limiter, not distributed protection. */
export function createOwnerCommandLimiter(limit = 60, windowMs = 60_000, now = Date.now) {
  let bucket: { owner: string; count: number; until: number } | undefined;
  let emergency: { owner: string; count: number; until: number } | undefined;
  return (owner: string, command: TarezoCommand) => {
    const time = now();
    // Reserve a separate small allowance for turning the emergency stop ON.
    const stopping = command.type === "setEmergency" && command.enabled;
    let active = stopping ? emergency : bucket;
    if (!active || active.owner !== owner || active.until <= time) active = { owner, count: 0, until: time + windowMs };
    if (stopping) emergency = active; else bucket = active;
    if (active.count >= (stopping ? 10 : limit)) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "طلبات كثيرة؛ انتظر دقيقة قبل المحاولة مجددًا" });
    active.count++;
  };
}

/** Auth is identity equality, independent of role, teamRole and first-visitor status. */
export function createTarezoRouter(repository: WorkspaceRepository = databaseWorkspaceRepository, limit = createOwnerCommandLimiter(), securityRepository: SecurityRepository = databaseSecurityRepository) {
  const ownerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
    if (!ENV.ownerOpenId || ctx.user.openId !== ENV.ownerOpenId) {
      throw new TRPCError({ code: "FORBIDDEN", message: "هذه المساحة خاصة بمالك المشروع فقط" });
    }
    await requireSecondFactor(ctx.req, ctx.user, securityRepository);
    return next({ ctx: { ...ctx, user: ctx.user } });
  });
  return router({
    workspace: ownerProcedure.query(({ ctx }) => repository.read(ctx.user.openId)),
    command: ownerProcedure.input(commandSchema).mutation(({ ctx, input }) => {
      limit(ctx.user.openId, input);
      return repository.command(ctx.user.openId, input);
    }),
  });
}
export const tarezoRouter = createTarezoRouter();
