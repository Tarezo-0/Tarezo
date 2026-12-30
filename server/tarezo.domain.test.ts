import { afterEach, describe, expect, it, vi } from "vitest";
import { initialWorkspace, type Workspace } from "../shared/tarezo";
import { applyCommand, commandSchema, createOwnerCommandLimiter, type TarezoCommand } from "./tarezo";

const change = (state: Workspace, input: TarezoCommand) => applyCommand(state, commandSchema.parse(input));
const newFlow = () => change(initialWorkspace(), { type: "createWorkflow", name: "مسار خاص", category: "content" });
afterEach(() => vi.restoreAllMocks());

describe("Tarezo local domain", () => {
  it("creates a planning project without fictitious progress or revenue", () => {
    const original = initialWorkspace();
    const state = change(original, { type: "createProject", title: "مشروع أصلي", category: "books", description: "موجز" });
    expect(state.projects[0]).toMatchObject({ title: "مشروع أصلي", status: "planning", progress: 0 });
    expect(state.projects[0].sample).toBeUndefined();
    expect(state.revision).toBe(1);
    expect(original).toEqual(initialWorkspace());
    expect(state).not.toHaveProperty("revenue");
  });

  it("creates an unconnected disabled workflow with review nodes", () => {
    const state = newFlow();
    expect(state.workflows[0]).toMatchObject({ name: "مسار خاص", enabled: false, version: 1, runs: 0 });
    expect(state.workflows[0].nodes.map(node => node.type)).toContain("review");
    expect(state.approvals).toEqual(initialWorkspace().approvals);
  });

  it("requestRun creates only a pending version-bound request", () => {
    const state = newFlow();
    const result = change(state, { type: "requestRun", id: state.workflows[0].id });
    expect(result.approvals[0]).toMatchObject({ kind: "run", status: "pending", cost: 0, workflowId: state.workflows[0].id, workflowVersion: 1 });
    expect(result.workflows[0].runs).toBe(0);
    expect(result.artifacts).toEqual([]);
    expect(() => change(result, { type: "requestRun", id: state.workflows[0].id })).toThrow("معلّق");
  });

  it("approved run is exactly one local validation, with no external/AI calls", () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network must not be used"));
    const created = newFlow();
    const state = change(created, { type: "requestRun", id: created.workflows[0].id });
    const approval = state.approvals[0];
    const result = change(state, { type: "decideApproval", id: approval.id, decision: "approved" });
    expect(result.approvals[0]).toMatchObject({ status: "approved", decidedAt: expect.any(String) });
    expect(result.workflows.find(flow => flow.id === approval.workflowId)?.runs).toBe(1);
    expect(result.activity[0].title).toBe("اكتمل الفحص المحلي فقط");
    expect(result.activity[0].detail).toContain("لم تُنفّذ");
    expect(result.artifacts).toHaveLength(0);
    expect(() => change(result, { type: "decideApproval", id: approval.id, decision: "approved" })).toThrow("مرة أخرى");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("editing invalidates pending approvals while preserving historical decisions", () => {
    const original = initialWorkspace();
    original.approvals.push({ ...original.approvals[0], id: "history", status: "approved", decidedAt: new Date().toISOString() });
    const flow = original.workflows[0];
    const state = change(original, { type: "saveWorkflow", id: flow.id, name: "اسم جديد", nodes: flow.nodes.slice(0, 4) });
    expect(state.workflows[0]).toMatchObject({ version: 2, sample: false, name: "اسم جديد" });
    expect(state.approvals.find(item => item.id === "approval-content")).toMatchObject({ status: "stale", workflowVersion: 1, decidedAt: expect.any(String) });
    expect(state.approvals.find(item => item.id === "history")?.status).toBe("approved");
    expect(() => change(state, { type: "decideApproval", id: "approval-content", decision: "approved" })).toThrow("مرة أخرى");
    const requested = change(state, { type: "requestRun", id: flow.id });
    expect(requested.approvals[0].workflowVersion).toBe(2);
  });

  it("toggle invalidates old requests and never starts an automatic run", () => {
    const state = change(initialWorkspace(), { type: "toggleWorkflow", id: "flow-content" });
    expect(state.workflows[0]).toMatchObject({ enabled: true, version: 2, runs: 0 });
    expect(state.approvals[0].status).toBe("stale");
  });

  it("checks workflow version at consumption even if a legacy request is still pending", () => {
    const state = initialWorkspace();
    state.workflows[0].version++;
    expect(() => change(state, { type: "decideApproval", id: "approval-content", decision: "approved" })).toThrow("إصدار");
    expect(state.approvals[0].status).toBe("pending");
    expect(state.workflows[0].runs).toBe(0);
  });

  it("draft request does not generate until approval; approved artifact is source template", () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network must not be used"));
    const requested = change(initialWorkspace(), { type: "createDraft", projectId: "project-kids", kind: "قصة أطفال", brief: "موجز المالك الأصلي" });
    expect(requested.artifacts).toHaveLength(0);
    expect(requested.approvals[0]).toMatchObject({ kind: "draft", status: "pending", cost: 0, brief: "موجز المالك الأصلي" });
    const result = change(requested, { type: "decideApproval", id: requested.approvals[0].id, decision: "approved" });
    expect(result.artifacts[0]).toMatchObject({ source: "template", projectId: "project-kids", kind: "قصة أطفال" });
    expect(result.artifacts[0].content).toContain("موجز المالك الأصلي");
    expect(result.artifacts[0].content).toContain("سلامة الأطفال");
    expect(result.artifacts[0].content).toContain("ليس محتوى مولدًا بالذكاء الاصطناعي");
    expect(() => change(result, { type: "decideApproval", id: requested.approvals[0].id, decision: "approved" })).toThrow();
    expect(result.projects[1].progress).toBe(0);
    expect(fetch).not.toHaveBeenCalled();
  });

  const bookState = () => {
    const requested = change(initialWorkspace(), { type: "createDraft", projectId: "project-books", kind: "خطة كتاب", brief: "كتاب عن العادات اليومية الصغيرة" });
    return change(requested, { type: "decideApproval", id: requested.approvals[0].id, decision: "approved" });
  };

  it("approved book draft creates an editable five-chapter manuscript, not a finished book", () => {
    const result = bookState();
    const artifact = result.artifacts[0];
    expect(artifact).toMatchObject({ source: "template", projectId: "project-books", kind: "خطة كتاب" });
    expect(artifact.book?.version).toBe(1);
    expect(artifact.book?.brief).toContain("العادات اليومية");
    expect(artifact.book?.chapters).toHaveLength(5);
    expect(new Set(artifact.book?.chapters.map(chapter => chapter.id)).size).toBe(5);
    expect(artifact.content).toContain("مصدر هذا المخطوط: هيكل تحريري من موجز المالك (template)");
    expect(artifact.content).toContain("الفصل 1: الفكرة والجمهور");
    expect(result.activity[0].title).toBe("أُنشئ مخطوط كتاب");
  });

  it("non-book drafts and book kinds outside the books category do not create a manuscript", () => {
    const kids = change(initialWorkspace(), { type: "createDraft", projectId: "project-kids", kind: "خطة كتاب", brief: "موجز" });
    const kidsResult = change(kids, { type: "decideApproval", id: kids.approvals[0].id, decision: "approved" });
    expect(kidsResult.artifacts[0].book).toBeUndefined();
    const saved = bookState();
    const plain = change(initialWorkspace(), { type: "createDraft", projectId: "project-content", kind: "مسودة محتوى", brief: "موجز" });
    const plainResult = change(plain, { type: "decideApproval", id: plain.approvals[0].id, decision: "approved" });
    expect(plainResult.artifacts[0].book).toBeUndefined();
    expect(() => change(plainResult, { type: "saveBook", id: plainResult.artifacts[0].id, subtitle: "", chapters: [{ id: "c1", heading: "فصل", body: "نص" }] })).toThrow("ليس مخطوط كتاب");
    expect(saved.artifacts[0].book?.version).toBe(1);
  });

  it("saveBook persists edits, bumps the manuscript version and re-renders content", () => {
    const state = bookState();
    const artifact = state.artifacts[0];
    const chapters = [
      { id: artifact.book!.chapters[0].id, heading: "بداية العادات", body: "نص كتبه المالك بنفسه." },
      { id: "chapter-new", heading: "فصل إضافي", body: "محتوى إضافي للمراجعة." },
    ];
    const result = change(state, { type: "saveBook", id: artifact.id, subtitle: "خطوات صغيرة لنتائج كبيرة", chapters });
    expect(result.revision).toBe(state.revision + 1);
    expect(result.artifacts[0].book).toMatchObject({ subtitle: "خطوات صغيرة لنتائج كبيرة", version: 2 });
    expect(result.artifacts[0].book?.brief).toBe(artifact.book?.brief);
    expect(result.artifacts[0].book?.chapters).toEqual(chapters);
    expect(result.artifacts[0].content).toContain("خطوات صغيرة لنتائج كبيرة");
    expect(result.artifacts[0].content).toContain("الفصل 2: فصل إضافي");
    expect(result.artifacts[0].content).toContain("يحتاج كتابة بشرية كاملة قبل النشر أو البيع");
    expect(result.activity[0].title).toBe("حُفظ مخطوط الكتاب");
    expect(state.artifacts[0].book?.version).toBe(1);
  });

  it("saveBook is blocked by emergency stop and unknown manuscripts are rejected", () => {
    const state = bookState();
    const artifact = state.artifacts[0];
    const stopped = change(state, { type: "setEmergency", enabled: true });
    expect(() => change(stopped, { type: "saveBook", id: artifact.id, subtitle: "", chapters: artifact.book!.chapters })).toThrow("الإيقاف الطارئ");
    expect(stopped.artifacts[0].book?.version).toBe(1);
    expect(() => change(state, { type: "saveBook", id: "not-found", subtitle: "", chapters: [{ id: "c1", heading: "فصل", body: "نص" }] })).toThrow("غير موجود");
  });

  it("rejection consumes a request once without generating artifacts or validations", () => {
    const result = change(initialWorkspace(), { type: "decideApproval", id: "approval-kids", decision: "rejected" });
    expect(result.approvals[1].status).toBe("rejected");
    expect(result.artifacts).toHaveLength(0);
    expect(result.workflows.every(flow => flow.runs === 0)).toBe(true);
    expect(() => change(result, { type: "decideApproval", id: "approval-kids", decision: "approved" })).toThrow();
    expect(() => change(result, { type: "decideApproval", id: "approval-kids", decision: "rejected" })).toThrow();
  });

  it.each(["approval-content", "approval-kids"])("emergency blocks approval %s and leaves it unconsumed", id => {
    const stopped = change(initialWorkspace(), { type: "setEmergency", enabled: true });
    expect(() => change(stopped, { type: "decideApproval", id, decision: "approved" })).toThrow("الإيقاف الطارئ");
    expect(stopped.approvals.find(item => item.id === id)?.status).toBe("pending");
    expect(stopped.artifacts).toHaveLength(0);
    expect(stopped.workflows.every(flow => flow.runs === 0)).toBe(true);
  });

  it("emergency blocks new execution requests and enabling, but permits rejection and settings", () => {
    const stopped = change(initialWorkspace(), { type: "setEmergency", enabled: true });
    expect(() => change(stopped, { type: "requestRun", id: "flow-content" })).toThrow("الإيقاف الطارئ");
    expect(() => change(stopped, { type: "createDraft", projectId: "project-kids", kind: "قصة", brief: "وصف" })).toThrow("الإيقاف الطارئ");
    expect(() => change(stopped, { type: "toggleWorkflow", id: "flow-content" })).toThrow("الإيقاف الطارئ");
    const rejected = change(stopped, { type: "decideApproval", id: "approval-content", decision: "rejected" });
    expect(rejected.approvals[0].status).toBe("rejected");
    const settings = change(stopped, { type: "saveSettings", ownerPhone: "+966500000000", dailyBudget: 25 });
    expect(settings.settings).toEqual({ emergencyStop: true, ownerPhone: "+966500000000", dailyBudget: 25 });
    const resumed = change(stopped, { type: "setEmergency", enabled: false });
    expect(resumed.approvals[0].status).toBe("pending");
    expect(resumed.workflows[0].runs).toBe(0);
  });

  it("cannot approve missing targets or silently invent entities", () => {
    const state = initialWorkspace();
    expect(() => change(state, { type: "requestRun", id: "not-found" })).toThrow("غير موجود");
    expect(() => change(state, { type: "createDraft", projectId: "not-found", kind: "قصة", brief: "وصف" })).toThrow("غير موجود");
    state.projects = [];
    expect(() => change(state, { type: "decideApproval", id: "approval-kids", decision: "approved" })).toThrow("غير موجود");
  });

  it("bounds activity and refuses unbounded workspace growth", () => {
    const state = initialWorkspace();
    state.activity = Array.from({ length: 500 }, (_, index) => ({ id: String(index), title: "نشاط", detail: "تفصيل", type: "info", createdAt: new Date().toISOString() }));
    expect(change(state, { type: "setEmergency", enabled: true }).activity).toHaveLength(500);
    state.projects = Array.from({ length: 500 }, () => ({ ...state.projects[0] }));
    expect(() => change(state, { type: "createProject", title: "مشروع", category: "books", description: "" })).toThrow("الحد");
  });
});

describe("Tarezo strict input contract", () => {
  it.each([
    { type: "createProject", title: " ", category: "books", description: "" },
    { type: "createProject", title: "a".repeat(121), category: "books", description: "" },
    { type: "createProject", title: "title", category: "trading", description: "" },
    { type: "createProject", title: "title", category: "books", description: "a".repeat(2001) },
    { type: "requestRun", id: "flow-content", role: "admin" },
    { type: "requestRun", id: "flow-content", workflowVersion: 2 },
    { type: "requestRun", id: "../bad" },
    { type: "decideApproval", id: "approval-content", decision: "pending" },
    { type: "createDraft", projectId: "project-kids", kind: "قصة", brief: "a".repeat(4001) },
    { type: "saveSettings", ownerPhone: "12345678", dailyBudget: 0 },
    { type: "saveSettings", ownerPhone: "+0123456789", dailyBudget: 0 },
    { type: "saveSettings", ownerPhone: "+966500000000", dailyBudget: -1 },
    { type: "saveSettings", ownerPhone: "", dailyBudget: Infinity },
    { type: "saveSettings", ownerPhone: "", dailyBudget: NaN },
    { type: "saveSettings", ownerPhone: "", dailyBudget: 1_000_000_001 },
    { type: "saveWorkflow", id: "flow-content", name: "Flow", nodes: [] },
    { type: "saveWorkflow", id: "flow-content", name: "Flow", nodes: [{ id: "n", type: "agent", label: "Agent", description: "", secret: "key" }] },
    { type: "saveWorkflow", id: "flow-content", name: "Flow", nodes: [{ id: "n", type: "agent", label: "A", description: "" }, { id: "n", type: "review", label: "B", description: "" }] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: [] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: [{ id: "c1", heading: "فصل", body: "نص" }, { id: "c1", heading: "فصل آخر", body: "نص" }] },
    { type: "saveBook", id: "book-1", subtitle: "a".repeat(301), chapters: [{ id: "c1", heading: "فصل", body: "نص" }] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: [{ id: "c1", heading: " ", body: "نص" }] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: [{ id: "../bad", heading: "فصل", body: "نص" }] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: [{ id: "c1", heading: "فصل", body: "a".repeat(20001) }] },
    { type: "saveBook", id: "book-1", subtitle: "", chapters: Array.from({ length: 61 }, (_, i) => ({ id: `c${i}`, heading: `فصل ${i}`, body: "" })), extra: true },
  ])("rejects invalid or unknown fields: %j", input => {
    expect(commandSchema.safeParse(input).success).toBe(false);
  });
  it("trims bounded text and supports an empty/unconnected phone and finite zero budget", () => {
    expect(commandSchema.parse({ type: "saveSettings", ownerPhone: " ", dailyBudget: 0 })).toEqual({ type: "saveSettings", ownerPhone: "", dailyBudget: 0 });
    expect(commandSchema.parse({ type: "createWorkflow", name: "  اسم  ", category: "kids" })).toMatchObject({ name: "اسم" });
    expect(commandSchema.parse({ type: "saveBook", id: "book-1", subtitle: "  عنوان فرعي  ", chapters: [{ id: "c1", heading: "  فصل  ", body: "  نص  " }] })).toEqual({ type: "saveBook", id: "book-1", subtitle: "عنوان فرعي", chapters: [{ id: "c1", heading: "فصل", body: "نص" }] });
  });
});

describe("bounded per-process command limit", () => {
  it("limits within the window, resets, and reserves emergency-stop capacity", () => {
    let time = 0;
    const limit = createOwnerCommandLimiter(2, 1000, () => time);
    const command: TarezoCommand = { type: "setEmergency", enabled: false };
    limit("owner", command); limit("owner", command);
    expect(() => limit("owner", command)).toThrow("طلبات كثيرة");
    expect(() => limit("owner", { type: "setEmergency", enabled: true })).not.toThrow();
    for (let i = 0; i < 9; i++) limit("owner", { type: "setEmergency", enabled: true });
    expect(() => limit("owner", { type: "setEmergency", enabled: true })).toThrow();
    time = 1000;
    expect(() => limit("owner", command)).not.toThrow();
  });
});
