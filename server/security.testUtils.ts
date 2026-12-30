import { vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { emptySecurityRow, type SecurityRepository, type SecurityRow } from "./security";

export function memorySecurityRepository(): SecurityRepository & { rows: Map<string, SecurityRow> } {
  const rows = new Map<string, SecurityRow>();
  let lane = Promise.resolve();
  return {
    rows,
    read: vi.fn(async owner => structuredClone(rows.get(owner) ?? null)),
    change(owner, update) {
      const work = lane.then(() => {
        const { row, result } = update(structuredClone(rows.get(owner) ?? emptySecurityRow(owner)));
        rows.set(owner, structuredClone(row));
        return result;
      });
      lane = work.then(() => undefined, () => undefined);
      return work;
    },
  };
}
export function securityContext(openId: string | null = "configured-owner", cookie?: string): TrpcContext {
  const configuredOwner = process.env.LEGACY_OWNER_OPEN_ID || process.env.OWNER_OPEN_ID || "";
  return {
    user: openId === null ? null : { id: 1, openId, role: "user", teamRole: null, name: "Owner", email: null, loginMethod: "manus", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    ownerAuthenticated: !!openId && openId === configuredOwner,
    req: { headers: { cookie } } as TrpcContext["req"],
    res: { setHeader: vi.fn(), cookie: vi.fn(), clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}
