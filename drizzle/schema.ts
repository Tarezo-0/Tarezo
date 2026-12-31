import { bigint, boolean, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import type { Workspace } from "../shared/tarezo";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Current Manus team role, separate from this site's role. */
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** One durable workspace per configured owner. No first-visitor ownership. */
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
