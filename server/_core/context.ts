import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { authenticateOwnerRequest } from "../ownerAuth";

type AuthenticatedUser = User & { taskUid?: string; isCron?: boolean };

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: AuthenticatedUser | null;
  ownerAuthenticated: boolean;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  let user: AuthenticatedUser | null = null;
  let ownerAuthenticated = false;
  try {
    user = await authenticateOwnerRequest(opts.req);
    ownerAuthenticated = true;
  } catch {
    // Authentication is optional for public procedures; protected procedures reject null.
    user = null;
  }
  return { req: opts.req, res: opts.res, user, ownerAuthenticated };
}
