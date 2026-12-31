import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { tarezoWorkspaces } from "../drizzle/schema";
import { initialWorkspace } from "../shared/tarezo";
import type { TrpcContext } from "./_core/context";
import { getDb } from "./db";
import { databaseWorkspaceRepository } from "./tarezo";
import { appRouter } from "./routers";

// Writes can only run inside the platform's isolated test harness. Never touch managed data.
const isolated = process.env.MANUS_WEBDEV_TEST_ACTIVE === "1";
const owner = "tarezo-isolated-owner";
const context = (openId = owner): TrpcContext => ({
  user: { id: 1, openId, role: "user", teamRole: null, name: "Owner", email: null, loginMethod: "manus", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
  req: { headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"],
});
const caller = () => appRouter.createCaller(context()).tarezo;
const rows = async () => (await getDb())!.select().from(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner));

describe.skipIf(!isolated)("Tarezo real isolated database + actual appRouter", () => {
  beforeAll(async () => {
    const uri = new URL(process.env.DATABASE_URL!);
    if (process.env.MANUS_TEST_DB_ACTIVE !== "1" || uri.hostname !== "127.0.0.1" || uri.pathname !== "/webdev_migration_test") throw new Error("Refusing non-isolated database writes");
    if (!await getDb()) throw new Error("Isolated database unavailable");
  });
  beforeEach(async () => {
    vi.stubEnv("OWNER_OPEN_ID", owner);
    await (await getDb())!.delete(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner));
  });
  afterEach(() => vi.unstubAllEnvs());
  afterAll(async () => {
    if (process.env.MANUS_TEST_DB_ACTIVE !== "1") return;
    const db = await getDb();
    if (db) {
      await db.delete(tarezoWorkspaces).where(eq(tarezoWorkspaces.ownerOpenId, owner));
      await db.$client.end();
    }
  });

  it("empty database has additive schema and non-writing owner workspace reads", async () => {
    expect(await rows()).toHaveLength(0);
    expect(await caller().workspace()).toEqual(initialWorkspace());
    expect(await caller().workspace()).toEqual(initialWorkspace());
    expect(await rows()).toHaveLength(0);
  });

  it("persists full JSON Workspace and revision, then returns durable state", async () => {
    const result = await caller().command({ type: "createProject", title: "مشروع محفوظ", category: "books", description: "أصلي" });
    expect(result.revision).toBe(1);
    const [stored] = await rows();
    expect(stored.state).toEqual(result);
    expect(stored.revision).toBe(result.revision);
    expect(stored.ownerOpenId).toBe(owner);
    expect(await caller().workspace()).toEqual(result);
  });

  it("saves a Pip free-tool record and keeps it after a fresh Workspace read", async () => {
    const pipCaller = appRouter.createCaller(context()).pip;
    const saved = await pipCaller.command({
      type: "pipSaveTool",
      name: "أداة اختبار معزولة",
      freeLimit: "للاختبار فقط",
      watermark: "لا",
      referenceImage: "نعم",
      url: "https://example.invalid/test-tool",
      verified: true,
    });

    expect(saved.pipData?.tools).toHaveLength(1);
    expect(saved.pipData?.tools[0]).toMatchObject({ name: "أداة اختبار معزولة", verified: true });

    // A new owner workspace query represents a page refresh; it must read the stored row.
    const afterRefresh = await appRouter.createCaller(context()).tarezo.workspace();
    expect(afterRefresh.pipData?.tools).toEqual(saved.pipData?.tools);
    expect((await rows())[0].state.pipData?.tools).toEqual(saved.pipData?.tools);
  });

  it("domain failure rolls back first-write initialization and later updates", async () => {
    await expect(caller().command({ type: "requestRun", id: "missing" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await rows()).toHaveLength(0);
    const result = await caller().command({ type: "setEmergency", enabled: true });
    await expect(caller().command({ type: "decideApproval", id: "approval-content", decision: "approved" })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(await caller().workspace()).toEqual(result);
    expect((await rows())[0].revision).toBe(1);
  });

  it("concurrent first writes preserve every project and create exactly one owner row", async () => {
    const count = 12;
    const updates = await Promise.all(Array.from({ length: count }, (_, index) => databaseWorkspaceRepository.command(owner, { type: "createProject", title: `Concurrent-${index}`, category: "content", description: "local" })));
    expect(updates.map(state => state.revision).sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, index) => index + 1));
    const [stored] = await rows();
    expect(await rows()).toHaveLength(1);
    expect(stored.state.projects).toHaveLength(initialWorkspace().projects.length + count);
    for (let index = 0; index < count; index++) expect(stored.state.projects.some(project => project.title === `Concurrent-${index}`)).toBe(true);
    expect(stored.revision).toBe(count);
    expect(stored.state.revision).toBe(count);
  }, 30_000);

  it("two concurrent approvals consume one run request exactly once", async () => {
    const created = await caller().command({ type: "createWorkflow", name: "Single run", category: "content" });
    const requested = await caller().command({ type: "requestRun", id: created.workflows[0].id });
    const id = requested.approvals[0].id;
    const outcomes = await Promise.allSettled(Array.from({ length: 2 }, () => databaseWorkspaceRepository.command(owner, { type: "decideApproval", id, decision: "approved" })));
    expect(outcomes.filter(outcome => outcome.status === "fulfilled")).toHaveLength(1);
    expect(outcomes.filter(outcome => outcome.status === "rejected")).toHaveLength(1);
    const stored = await caller().workspace();
    expect(stored.revision).toBe(3);
    expect(stored.workflows[0].runs).toBe(1);
    expect(stored.approvals[0].status).toBe("approved");
    expect(stored.activity.filter(item => item.title === "اكتمل التنفيذ الداخلي")).toHaveLength(1);
  });

  it("two concurrent draft approvals generate only one durable template", async () => {
    const requested = await caller().command({ type: "createDraft", projectId: "project-kids", kind: "قصة", brief: "مراجعة سلامة" });
    const id = requested.approvals[0].id;
    const outcomes = await Promise.allSettled(Array.from({ length: 2 }, () => databaseWorkspaceRepository.command(owner, { type: "decideApproval", id, decision: "approved" })));
    expect(outcomes.filter(outcome => outcome.status === "fulfilled")).toHaveLength(1);
    const stored = await caller().workspace();
    expect(stored.revision).toBe(2);
    expect(stored.artifacts).toHaveLength(1);
    expect(stored.artifacts[0].source).toBe("template");
    expect(stored.approvals[0].status).toBe("approved");
  });

  it("edits persist stale approvals and old approvals cannot run", async () => {
    const initial = await caller().workspace();
    const edited = await caller().command({ type: "saveWorkflow", id: "flow-content", name: "Edited", nodes: initial.workflows[0].nodes });
    expect(edited.approvals[0].status).toBe("stale");
    await expect(caller().command({ type: "decideApproval", id: "approval-content", decision: "approved" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(await caller().workspace()).toEqual(edited);
  });

  it("emergency is checked from durable state for both run and draft approval", async () => {
    await caller().command({ type: "setEmergency", enabled: true });
    const outcomes = await Promise.allSettled(["approval-content", "approval-kids"].map(id => databaseWorkspaceRepository.command(owner, { type: "decideApproval", id, decision: "approved" })));
    expect(outcomes.every(outcome => outcome.status === "rejected")).toBe(true);
    const stopped = await caller().workspace();
    expect(stopped.revision).toBe(1);
    expect(stopped.artifacts).toHaveLength(0);
    expect(stopped.approvals.every(item => item.status === "pending")).toBe(true);
    expect(stopped.workflows.every(item => item.runs === 0)).toBe(true);
    const rejected = await caller().command({ type: "decideApproval", id: "approval-kids", decision: "rejected" });
    expect(rejected.approvals[1].status).toBe("rejected");
  });

  it("actual appRouter denies first visitors and team admins without creating rows", async () => {
    const other = context("not-owner");
    other.user!.role = "admin";
    other.user!.teamRole = "owner";
    await expect(appRouter.createCaller(other).tarezo.workspace()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(appRouter.createCaller(other).tarezo.command({ type: "setEmergency", enabled: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await rows()).toHaveLength(0);
    expect(await (await getDb())!.select().from(tarezoWorkspaces)).toHaveLength(0);
  });
});
