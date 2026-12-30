import { bigint, boolean, index, int, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import type { Workspace } from "../shared/tarezo";

/** Legacy application identity table retained so existing workspace and TOTP ownership keys stay stable. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  /** Legacy owner identity key. Keep unchanged to preserve linked Tarezo data. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Better Auth user records map back to the stable legacy ownerOpenId. */
export const authUsers = mysqlTable("auth_user", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  image: text("image"),
  legacyOpenId: varchar("legacyOpenId", { length: 64 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const authSessions = mysqlTable("auth_session", {
  id: varchar("id", { length: 36 }).primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  ipAddress: varchar("ipAddress", { length: 64 }),
  userAgent: text("userAgent"),
  userId: varchar("userId", { length: 36 }).notNull().references(() => authUsers.id, { onDelete: "cascade" }),
}, table => [index("auth_session_user_id_idx").on(table.userId)]);

export const authAccounts = mysqlTable("auth_account", {
  id: varchar("id", { length: 36 }).primaryKey(),
  accountId: varchar("accountId", { length: 255 }).notNull(),
  providerId: varchar("providerId", { length: 255 }).notNull(),
  userId: varchar("userId", { length: 36 }).notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  uniqueIndex("auth_account_provider_account_uq").on(table.providerId, table.accountId),
  index("auth_account_user_id_idx").on(table.userId),
]);

export const authVerifications = mysqlTable("auth_verification", {
  id: varchar("id", { length: 36 }).primaryKey(),
  identifier: varchar("identifier", { length: 255 }).notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("auth_verification_identifier_idx").on(table.identifier)]);

/** One durable workspace per configured owner. */
export const tarezoWorkspaces = mysqlTable("tarezo_workspaces", {
  id: int("id").autoincrement().primaryKey(),
  ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull().unique(),
  state: json("state").$type<Workspace>().notNull(),
  revision: int("revision", { unsigned: true }).default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** Optional owner-enrolled TOTP; plaintext seeds never enter the database. */
export const tarezoSecurity = mysqlTable("tarezo_security", {
  ownerOpenId: varchar("ownerOpenId", { length: 64 }).primaryKey(),
  enabled: boolean("enabled").default(false).notNull(),
  activeSecretCipher: text("activeSecretCipher"),
  pendingSecretCipher: text("pendingSecretCipher"),
  pendingExpiresAt: timestamp("pendingExpiresAt"),
  securityVersion: varchar("securityVersion", { length: 36 }).notNull(),
  lastUsedStep: bigint("lastUsedStep", { mode: "number" }).default(-1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
