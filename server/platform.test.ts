import { afterEach, describe, expect, it, vi } from "vitest";
import { jwtVerify } from "jose";
import { publicPlatformConfig, publicPlatformScript } from "./_core/publicConfig";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { listLLMModels } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";
import { storageGetSignedUrl, storagePutPrivate, storagePutPublic } from "./storage";
import { COOKIE_NAME } from "../shared/const";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("current platform integration", () => {
  it("exposes only named public runtime configuration", () => {
    const env = { MANUS_PROJECT_ID: " project-test ", MANUS_OAUTH_PORTAL_URL: " https://portal.example/// ", MANUS_API_KEY: "server-only-test", MANUS_JWT_SECRET: "signing-only-test", DATABASE_URL: "db-only-test", MANUS_API_BROWSER_KEY: "public-browser-test", MANUS_ANALYTICS_ENDPOINT: "https://analytics.example", MANUS_ANALYTICS_WEBSITE_ID: "site-test" };
    expect(publicPlatformConfig(env)).toEqual({
      projectId: "project-test",
      oauthPortalUrl: "https://portal.example",
      apiUrl: "",
      apiBrowserKey: "public-browser-test",
    });
    const script = publicPlatformScript(env);
    for (const value of [env.MANUS_API_KEY, env.MANUS_JWT_SECRET, env.DATABASE_URL]) expect(script).not.toContain(value);
    const appended: unknown[] = [];
    const fakeDocument = { createElement: () => ({ setAttribute() {} }), head: { appendChild: (node: unknown) => appended.push(node) } };
    new Function("window", "document", script)({}, fakeDocument);
    expect(appended).toHaveLength(0);
    new Function("window", "document", publicPlatformScript({}))({}, fakeDocument);
    expect(appended).toHaveLength(0);
  });
  it("normalizes portal URL, sets matching state cookie, and supports getRandomValues fallback when starting login", async () => {
    const fakeWindow: {
      __MANUS_CONFIG__?: Record<string, string>;
      location: { origin: string; href: string };
      self: unknown;
      top: unknown;
    } = {
      __MANUS_CONFIG__: {
        projectId: " proj-123 ",
        oauthPortalUrl: "https://portal.example///",
        apiUrl: "",
        apiBrowserKey: "",
      },
      location: { origin: "https://app.example", href: "https://app.example/" },
      self: null,
      top: null,
    };
    fakeWindow.self = fakeWindow;
    fakeWindow.top = fakeWindow;
    const fakeDocument = { cookie: "" };
    vi.stubGlobal("window", fakeWindow);
    vi.stubGlobal("document", fakeDocument);
    vi.stubGlobal("crypto", {
      getRandomValues: (arr: Uint8Array) => {
        arr.fill(0xab);
        return arr;
      },
    });
    const { startLogin, LOGIN_NOT_CONFIGURED_KEY } = await import("../client/src/const");
    const { OAUTH_STATE_COOKIE, decodeOAuthState } = await import("../shared/const");
    startLogin();
    const target = new URL(fakeWindow.location.href);
    expect(target.origin + target.pathname).toBe("https://portal.example/app-auth");
    expect(target.searchParams.get("appId")).toBe("proj-123");
    expect(target.searchParams.get("redirectUri")).toBe("https://app.example/api/oauth/callback");
    expect(target.searchParams.get("responseType")).toBe("code");
    const state = decodeOAuthState(target.searchParams.get("state") ?? "");
    expect(state.nonce).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(fakeDocument.cookie).toContain(`${OAUTH_STATE_COOKIE}=${state.nonce}; Path=/; Max-Age=1800; SameSite=None; Secure`);

    fakeDocument.cookie = "";
    fakeWindow.location.href = "https://app.example/";
    fakeWindow.__MANUS_CONFIG__ = {
      projectId: "proj-123",
      oauthPortalUrl: "javascript:alert(1)",
      apiUrl: "",
      apiBrowserKey: "",
    };
    expect(() => startLogin()).toThrow(LOGIN_NOT_CONFIGURED_KEY);
    expect(fakeDocument.cookie).toBe("");
    expect(fakeWindow.location.href).toBe("https://app.example/");
  });
  it("retries loading only whitelisted public config JSON when window.__MANUS_CONFIG__ is empty", async () => {
    const fakeWindow: { __MANUS_CONFIG__?: Record<string, string> } = {
      __MANUS_CONFIG__: { projectId: "", oauthPortalUrl: "", apiUrl: "", apiBrowserKey: "" },
    };
    vi.stubGlobal("window", fakeWindow);
    const request = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({
        projectId: " proj-runtime ",
        oauthPortalUrl: "https://portal.example/",
        apiUrl: "",
        apiBrowserKey: "pub",
        secretField: "must-not-copy",
      }))
    );
    vi.stubGlobal("fetch", request);
    const { ensurePublicLoginConfig } = await import("../client/src/const");
    expect(await ensurePublicLoginConfig()).toBe(true);
    expect(request).toHaveBeenCalledWith("/api/platform/config", {
      cache: "no-store",
      credentials: "same-origin",
    });
    expect(fakeWindow.__MANUS_CONFIG__).toEqual({
      projectId: "proj-runtime",
      oauthPortalUrl: "https://portal.example",
      apiUrl: "",
      apiBrowserKey: "pub",
    });
  });
  it("does not guess a production API when the project environment is absent", async () => {
    vi.stubEnv("MANUS_API_URL", ""); vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    await expect(listLLMModels()).rejects.toThrow("MANUS_API_URL");
    expect(request).not.toHaveBeenCalled();
  });
  it("persists URL-only image results through current managed storage", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example"); vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ image: { url: "https://image.example/result.png", mimeType: "image/png" } })))
      .mockResolvedValueOnce(new Response(new Uint8Array([1, 2, 3])))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/object" })))
      .mockResolvedValueOnce(new Response(""));
    vi.stubGlobal("fetch", request);
    const image = await generateImage({ prompt: "test", originalImages: [] });
    expect(image.url).toMatch(/^\/manus-storage\/public\/generated\//);
    expect(request).toHaveBeenCalledTimes(4);
    expect(JSON.parse(request.mock.calls[0][1].body)).toHaveProperty("originalImages");
  });
  it("routes public/private storage helpers and short-lived signed URLs cleanly", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example"); vi.stubEnv("MANUS_API_KEY", "test-only");
    const request = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/pub" })))
      .mockResolvedValueOnce(new Response(""))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://upload.example/priv" })))
      .mockResolvedValueOnce(new Response(""))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=300" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=60" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.example/priv?Expires=3600" })));
    vi.stubGlobal("fetch", request);
    const pub = await storagePutPublic("avatars/a.png", "ok", "image/png");
    expect(pub.key).toMatch(/^public\/avatars\/a_[0-9a-f]{8}\.png$/);
    expect(pub.url).toBe(`/manus-storage/${pub.key}`);
    const priv = await storagePutPrivate("invoices/inv.pdf", "secret", "application/pdf");
    expect(priv.key).toMatch(/^private\/invoices\/inv_[0-9a-f]{8}\.pdf$/);
    expect("url" in priv).toBe(false);
    const signed = await storageGetSignedUrl(priv.key, 300);
    expect(signed).toBe("https://cdn.example/priv?Expires=300");
    const signUrl = new URL(String(request.mock.calls[4][0]));
    expect(signUrl.searchParams.get("path")).toBe(priv.key);
    expect(signUrl.searchParams.get("expires")).toBe("300");
    await storageGetSignedUrl(priv.key, 30);
    expect(new URL(String(request.mock.calls[5][0])).searchParams.get("expires")).toBe("60");
    await storageGetSignedUrl(priv.key, 86400);
    expect(new URL(String(request.mock.calls[6][0])).searchParams.get("expires")).toBe("3600");
  });
  it("uses a distinct secure app cookie behind the HTTPS Preview proxy", () => {
    expect(COOKIE_NAME).not.toBe("app_session_id");
    expect(getSessionCookieOptions({ protocol: "http", headers: {} } as never)).toMatchObject({ secure: true, httpOnly: true, sameSite: "none" });
  });
  it("binds signed app sessions to this project and accepts an empty display name", async () => {
    vi.stubEnv("MANUS_PROJECT_ID", "project-test");
    vi.stubEnv("MANUS_JWT_SECRET", "unit-test-signing-key-never-deployed");
    const token = await sdk.signSession({ openId: "user-test", appId: "project-test", name: "" });
    expect(await sdk.verifySession(token)).toMatchObject({ openId: "user-test" });
    vi.stubEnv("MANUS_PROJECT_ID", "different-project");
    expect(await sdk.verifySession(token)).toBeNull();
  });
  it("issues app sessions that pass a login max-age check", async () => {
    vi.stubEnv("MANUS_JWT_SECRET", "unit-test-signing-key-never-deployed");
    const token = await sdk.signSession({ openId: "user-test", appId: "project-test", name: "" });
    // jose's maxTokenAge rejects tokens without an issued-at time.
    const secret = new TextEncoder().encode("unit-test-signing-key-never-deployed");
    await expect(jwtVerify(token, secret, { maxTokenAge: "7d" })).resolves.toBeDefined();
  });
});
