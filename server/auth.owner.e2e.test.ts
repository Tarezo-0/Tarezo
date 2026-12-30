import { beforeAll, describe, expect, it } from "vitest";

const baseUrl = process.env.MANUS_WEBDEV_TEST_BASE_URL;
const testPassword = process.env.AUTH_TEST_PASSWORD;

describe.skipIf(!baseUrl || !testPassword).sequential("single-owner email/password authentication (isolated HTTP E2E)", () => {
  let cookiePair = "";
  const request = (path: string, init: RequestInit = {}) => fetch(new URL(path, baseUrl), {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Origin: baseUrl!,
    },
  });

  async function signIn(password: string) {
    return request("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: process.env.OWNER_EMAIL, password, rememberMe: true }),
    });
  }

  beforeAll(async () => {
    const response = await signIn(testPassword!);
    expect(response.ok).toBe(true);
    const cookies = response.headers.getSetCookie?.() ?? [response.headers.get("set-cookie") ?? ""];
    const sessionCookie = cookies.find(value => /session_token/i.test(value));
    expect(sessionCookie).toBeTruthy();
    expect(sessionCookie).toMatch(/HttpOnly/i);
    expect(sessionCookie).toMatch(/SameSite=None/i);
    expect(sessionCookie).toMatch(/Secure/i);
    cookiePair = sessionCookie!.split(";")[0];
  });

  it("accepts the owner password and rejects a wrong password", async () => {
    const session = await request("/api/auth/get-session", { headers: { Cookie: cookiePair } });
    expect(session.ok).toBe(true);
    expect(await session.json()).toMatchObject({ user: { email: process.env.OWNER_EMAIL } });
    const wrong = await signIn(`${testPassword!}-wrong`);
    expect(wrong.ok).toBe(false);
  });

  it("does not allow public account registration", async () => {
    const response = await request("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "visitor@example.invalid", password: "not-a-real-account-password", name: "Visitor" }),
    });
    expect(response.ok).toBe(false);
  });

  it("redirects logged-out protected pages to /login and allows the owner session", async () => {
    const loggedOut = await request("/projects", { redirect: "manual" });
    expect(loggedOut.status).toBe(302);
    expect(loggedOut.headers.get("location")).toMatch(/^\/login\?next=/);
    const response = await request("/projects", { headers: { Cookie: cookiePair } });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("<html");
  });

  it("revokes the existing owner session on logout", async () => {
    const logout = await request("/api/auth/sign-out", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookiePair },
      body: "{}",
    });
    expect(logout.ok).toBe(true);
    const session = await request("/api/auth/get-session", { headers: { Cookie: cookiePair } });
    expect(await session.json()).toBeNull();
  });
});
