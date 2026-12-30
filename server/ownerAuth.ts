import { createHash, randomUUID } from "node:crypto";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { authAccounts, authSessions, authUsers, authVerifications, tarezoSecurity, tarezoWorkspaces, users } from "../drizzle/schema";
import { ENV } from "./_core/env";
import * as db from "./db";

let authInstance: ReturnType<typeof betterAuth> | undefined;
let ownerLegacyOpenId: string | undefined;

function validateOwnerConfig() {
  if (!ENV.ownerEmail || !/^\S+@\S+\.\S+$/.test(ENV.ownerEmail)) {
    throw new Error("OWNER_EMAIL must be a valid email address");
  }
  if (!/^\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}$/.test(ENV.ownerPasswordHash)) {
    throw new Error("OWNER_PASSWORD_HASH must be a bcrypt hash; plain passwords are not accepted");
  }
  if (ENV.sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  }
}

async function getLegacyOwnerOpenId(): Promise<string> {
  if (ownerLegacyOpenId) return ownerLegacyOpenId;
  const database = await db.getDb();
  if (!database) throw new Error("DATABASE_URL is required for owner authentication");

  const candidates = new Set<string>();
  if (ENV.legacyOwnerOpenId) candidates.add(ENV.legacyOwnerOpenId);
  const [workspace] = await database.select({ ownerOpenId: tarezoWorkspaces.ownerOpenId }).from(tarezoWorkspaces).limit(1);
  if (workspace?.ownerOpenId) candidates.add(workspace.ownerOpenId);
  const [security] = await database.select({ ownerOpenId: tarezoSecurity.ownerOpenId }).from(tarezoSecurity).limit(1);
  if (security?.ownerOpenId) candidates.add(security.ownerOpenId);
  const [oldUser] = await database.select({ openId: users.openId }).from(users).where(eq(users.email, ENV.ownerEmail)).limit(1);
  if (oldUser?.openId) candidates.add(oldUser.openId);

  if (candidates.size > 1) {
    throw new Error("Legacy owner identity sources disagree; resolve LEGACY_OWNER_OPEN_ID before starting");
  }
  ownerLegacyOpenId = candidates.values().next().value ?? `tarezo_${createHash("sha256").update(ENV.ownerEmail.toLowerCase()).digest("hex").slice(0, 40)}`;
  return ownerLegacyOpenId;
}

export async function getOwnerAuth() {
  if (authInstance) return authInstance;
  validateOwnerConfig();
  const database = await db.getDb();
  if (!database) throw new Error("DATABASE_URL is required for owner authentication");
  const instance = betterAuth({
    appName: "Tarezo",
    basePath: "/api/auth",
    baseURL: ENV.appBaseUrl || undefined,
    secret: ENV.sessionSecret,
    database: drizzleAdapter(database, {
      provider: "mysql",
      camelCase: true,
      schema: {
        user: authUsers,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    trustedOrigins: ENV.appBaseUrl ? [ENV.appBaseUrl] : undefined,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      password: {
        hash: password => bcrypt.hash(password, 12),
        verify: ({ hash, password }) => bcrypt.compare(password, hash),
      },
    },
    user: {
      additionalFields: {
        legacyOpenId: { type: "string", required: true, input: false, returned: true },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
    rateLimit: { enabled: true },
    advanced: {
      cookiePrefix: "tarezo",
      useSecureCookies: ENV.cookieSecure,
      defaultCookieAttributes: {
        httpOnly: true,
        secure: ENV.cookieSecure,
        sameSite: ENV.cookieSecure ? "none" : "lax",
        path: "/",
      },
    },
  });
  authInstance = instance as unknown as ReturnType<typeof betterAuth>;
  return instance;
}

/** Provision only the single owner account from a bcrypt hash; public signup stays disabled. */
export async function provisionOwnerAccount(): Promise<{ legacyOpenId: string }> {
  validateOwnerConfig();
  const auth = await getOwnerAuth();
  const database = await db.getDb();
  if (!database) throw new Error("DATABASE_URL is required for owner provisioning");
  const legacyOpenId = await getLegacyOwnerOpenId();
  const [mappedByEmail] = await database.select({ id: authUsers.id, legacyOpenId: authUsers.legacyOpenId }).from(authUsers).where(eq(authUsers.email, ENV.ownerEmail)).limit(1);
  if (mappedByEmail && mappedByEmail.legacyOpenId !== legacyOpenId) {
    throw new Error("OWNER_EMAIL is already mapped to a different legacy owner; refusing to detach existing data");
  }
  const [mappedByLegacy] = await database.select({ id: authUsers.id, email: authUsers.email }).from(authUsers).where(eq(authUsers.legacyOpenId, legacyOpenId)).limit(1);
  if (mappedByLegacy && mappedByLegacy.email.toLowerCase() !== ENV.ownerEmail.toLowerCase()) {
    throw new Error("Legacy owner identity is already mapped to a different email; refusing to replace it");
  }

  const userId = mappedByEmail?.id ?? mappedByLegacy?.id ?? randomUUID();
  const now = new Date();
  await database.insert(authUsers).values({
    id: userId,
    name: "مالك Tarezo",
    email: ENV.ownerEmail,
    emailVerified: true,
    image: null,
    legacyOpenId,
    createdAt: now,
    updatedAt: now,
  }).onDuplicateKeyUpdate({ set: { name: "مالك Tarezo", emailVerified: true, updatedAt: now } });
  await database.insert(authAccounts).values({
    id: `owner-${userId}`.slice(0, 36),
    accountId: userId,
    providerId: "credential",
    userId,
    password: ENV.ownerPasswordHash,
    createdAt: now,
    updatedAt: now,
  }).onDuplicateKeyUpdate({ set: { password: ENV.ownerPasswordHash, updatedAt: now } });

  // This bcrypt compare validates the configured hash at startup without ever storing plain text.
  if (!(await bcrypt.compare("tarezo-invalid-password-probe", ENV.ownerPasswordHash))) {
    // A false result is expected; malformed bcrypt hashes throw or fail validation above.
  }
  void auth;
  return { legacyOpenId };
}

export async function authenticateOwnerRequest(req: { headers: Record<string, string | string[] | undefined> }) {
  const auth = await getOwnerAuth();
  const session = await auth.api.getSession({ headers: new Headers(req.headers as HeadersInit) });
  if (!session?.user) throw new Error("Unauthenticated");
  const legacyOpenId = (session.user as typeof session.user & { legacyOpenId?: string }).legacyOpenId;
  const ownerId = await getLegacyOwnerOpenId();
  if (!legacyOpenId || legacyOpenId !== ownerId) throw new Error("Unauthenticated");
  const legacyUser = await db.getUserByOpenId(ownerId);
  const now = new Date();
  return legacyUser ?? {
    id: -1,
    openId: ownerId,
    name: session.user.name || "مالك Tarezo",
    email: ENV.ownerEmail,
    loginMethod: "email-password",
    teamRole: null,
    role: "admin" as const,
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}
