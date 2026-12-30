// Runtime configuration. Owner authentication no longer depends on Manus OAuth variables.
export const ENV = {
  get ownerEmail() { return process.env.OWNER_EMAIL?.trim().toLowerCase() ?? ""; },
  get ownerPasswordHash() { return process.env.OWNER_PASSWORD_HASH ?? ""; },
  get sessionSecret() { return process.env.SESSION_SECRET ?? ""; },
  get appBaseUrl() { return process.env.APP_BASE_URL?.replace(/\/$/, "") ?? ""; },
  get cookieSecure() { return process.env.COOKIE_SECURE !== "false"; },
  get databaseUrl() { return process.env.DATABASE_URL ?? ""; },
  // Optional mapping override for an existing owner record; normally discovered from stored data.
  get legacyOwnerOpenId() { return process.env.LEGACY_OWNER_OPEN_ID ?? process.env.OWNER_OPEN_ID ?? ""; },
  // Compatibility aliases retained only for old non-login integration modules.
  get ownerOpenId() { return this.legacyOwnerOpenId; },
  get appId() { return process.env.MANUS_PROJECT_ID ?? "tarezo"; },
  get cookieSecret() { return process.env.MANUS_JWT_SECRET ?? this.sessionSecret; },
  // Optional key material used only to decrypt legacy v1 TOTP ciphertext during migration.
  get legacyTotpSecret() { return process.env.LEGACY_TOTP_SECRET ?? process.env.MANUS_JWT_SECRET ?? ""; },
  get legacyTotpProjectId() { return process.env.LEGACY_TOTP_APP_ID ?? process.env.MANUS_PROJECT_ID ?? ""; },
  // Optional Manus services remain available to unrelated integrations, not authentication.
  get forgeApiUrl() { return process.env.MANUS_API_URL ?? ""; },
  get forgeApiKey() { return process.env.MANUS_API_KEY ?? ""; },
  get isProduction() { return process.env.NODE_ENV === "production"; },
};
