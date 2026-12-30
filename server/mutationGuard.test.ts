import { afterAll, beforeAll, describe, expect, it } from "vitest";
import express from "express";
import { createServer, type Server } from "node:http";
import { tarezoMutationGuard } from "./mutationGuard";

let server: Server, base: string;
beforeAll(async () => {
  const app = express();
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.post("/api/oauth/callback", (_req, res) => res.json({ oauth: true }));
  app.use("/api/trpc", tarezoMutationGuard, (_req, res) => res.json({ ok: true }));
  server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
afterAll(async () => { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); });

describe("API-only mutation preflight header guard", () => {
  it("rejects JSON POST without exact custom client header", async () => {
    for (const header of [undefined, "forged", "Tarezo"]) {
      const response = await fetch(`${base}/api/trpc/tarezo.command`, { method: "POST", headers: { "Content-Type": "application/json", ...(header ? { "x-tarezo-client": header } : {}) }, body: "{}" });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ error: "TAREZO_CLIENT_HEADER_REQUIRED" });
    }
  });
  it("rejects simple form/text POST even with the header", async () => {
    for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data"]) {
      expect((await fetch(`${base}/api/trpc`, { method: "POST", headers: { "Content-Type": type, "x-tarezo-client": "tarezo" }, body: "{}" })).status).toBe(403);
    }
  });
  it("accepts required header and JSON content type including charset", async () => {
    const response = await fetch(`${base}/api/trpc/security.enable`, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8", "x-tarezo-client": "tarezo" }, body: "{}" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });
  it("does not block GET queries, OAuth, health, or supply CORS permission", async () => {
    expect((await fetch(`${base}/api/trpc/security.status`)).status).toBe(200);
    expect(await (await fetch(`${base}/api/health`)).json()).toEqual({ status: "ok" });
    expect((await fetch(`${base}/api/oauth/callback`, { method: "POST", body: "" })).status).toBe(200);
    const response = await fetch(`${base}/api/trpc/security.enable`, { method: "OPTIONS", headers: { Origin: "https://attacker.example", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "x-tarezo-client,content-type" } });
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
    expect(response.headers.get("access-control-allow-headers")).toBeNull();
  });
});
