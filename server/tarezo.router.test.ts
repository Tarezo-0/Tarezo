import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialWorkspace, type Workspace } from "../shared/tarezo";
import type { TrpcContext } from "./_core/context";
import { applyCommand, createTarezoRouter as createProductionTarezoRouter, type WorkspaceRepository } from "./tarezo";
import { appRouter } from "./routers";
import { memorySecurityRepository } from "./security.testUtils";

const createTarezoRouter = (repository: WorkspaceRepository, limit?: Parameters<typeof createProductionTarezoRouter>[1]) => createProductionTarezoRouter(repository, limit, memorySecurityRepository());

const context = (openId: string | null, role: "user" | "admin" = "user", teamRole: string | null = null): TrpcContext => ({
  user: openId === null ? null : { id: 1, openId, role, teamRole, name: "Owner", email: null, loginMethod: "manus", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
  req: { headers: {} } as TrpcContext["req"],
  res: {} as TrpcContext["res"],
});
let state: Workspace;
let repository: WorkspaceRepository & { read: ReturnType<typeof vi.fn>; command: ReturnType<typeof vi.fn> };
beforeEach(() => {
  vi.stubEnv("OWNER_OPEN_ID", "configured-owner");
  state = initialWorkspace();
  repository = {
    read: vi.fn(async () => structuredClone(state)),
    command: vi.fn(async (_owner, command) => { state = applyCommand(state, command); return state; }),
    mutate: vi.fn(async (_owner, transition) => { state = transition(structuredClone(state)); return state; }),
  };
});
afterEach(() => vi.unstubAllEnvs());

describe("Tarezo router authorization and contract", () => {
  it("allows the configured owner regardless of site/team role and returns full Workspace", async () => {
    const caller = createTarezoRouter(repository).createCaller(context("configured-owner", "user", "member"));
    expect(await caller.workspace()).toEqual(initialWorkspace());
    expect(repository.command).not.toHaveBeenCalled();
    const next = await caller.command({ type: "createProject", title: "اختبار", category: "fashion", description: "مشروع أصلي" });
    expect(next.projects[0].title).toBe("اختبار");
    expect(next.revision).toBe(1);
    expect(repository.command).toHaveBeenCalledWith("configured-owner", expect.objectContaining({ type: "createProject" }));
    expect(next).toHaveProperty("settings");
    expect(next).toHaveProperty("approvals");
  });

  it.each([
    [null, "user", null, "UNAUTHORIZED"],
    ["first-visitor", "user", null, "FORBIDDEN"],
    ["other-admin", "admin", "owner", "FORBIDDEN"],
    ["Configured-Owner", "admin", "admin", "FORBIDDEN"],
  ] as const)("denies identity %s before reading or writing", async (openId, role, teamRole, code) => {
    const caller = createTarezoRouter(repository).createCaller(context(openId, role, teamRole));
    await expect(caller.workspace()).rejects.toMatchObject({ code });
    await expect(caller.command({ type: "setEmergency", enabled: false })).rejects.toMatchObject({ code });
    expect(repository.read).not.toHaveBeenCalled();
    expect(repository.command).not.toHaveBeenCalled();
  });

  it("fails closed when OWNER_OPEN_ID is missing; no first-visitor admin", async () => {
    vi.stubEnv("OWNER_OPEN_ID", "");
    const caller = createTarezoRouter(repository).createCaller(context("first-visitor", "admin", "owner"));
    await expect(caller.workspace()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.command({ type: "setEmergency", enabled: false })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(repository.read).not.toHaveBeenCalled();
    expect(repository.command).not.toHaveBeenCalled();
  });

  it("rejects forged fields at actual router boundary before persistence", async () => {
    const caller = createTarezoRouter(repository).createCaller(context("configured-owner"));
    await expect(caller.command({ type: "requestRun", id: "flow-content", role: "admin" } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.command({ type: "saveSettings", ownerPhone: "+966500000000", dailyBudget: Infinity })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repository.command).not.toHaveBeenCalled();
  });

  it("propagates unavailable storage instead of reporting a fake successful command", async () => {
    repository.command.mockRejectedValueOnce(new Error("DB unavailable"));
    const caller = createTarezoRouter(repository).createCaller(context("configured-owner"));
    await expect(caller.command({ type: "setEmergency", enabled: true })).rejects.toThrow("DB unavailable");
    expect(state.revision).toBe(0);
  });

  it("applies the limiter before invoking mutation persistence", async () => {
    const limit = vi.fn(() => { throw new Error("rate limited"); });
    const caller = createTarezoRouter(repository, limit).createCaller(context("configured-owner"));
    await expect(caller.command({ type: "setEmergency", enabled: false })).rejects.toThrow("rate limited");
    expect(repository.command).not.toHaveBeenCalled();
    expect(await caller.workspace()).toEqual(initialWorkspace());
  });

  it("is mounted on actual appRouter.tarezo and leaves existing public auth.me intact", async () => {
    const caller = appRouter.createCaller(context("other-admin", "admin", "owner"));
    expect(await caller.auth.me()).toMatchObject({ openId: "other-admin", role: "admin" });
    await expect(caller.tarezo.workspace()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.tarezo.command({ type: "setEmergency", enabled: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
