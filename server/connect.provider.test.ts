import { describe, expect, it, vi } from "vitest";
import type { AiProviderId } from "../shared/ai-routing";
import { checkAiProviderKey } from "./connect";

const providers: { id: AiProviderId; url: string; header: string; body: unknown }[] = [
  { id: "gemini", url: "https://generativelanguage.googleapis.com/v1beta/models", header: "x-goog-api-key", body: { models: [] } },
  { id: "openai", url: "https://api.openai.com/v1/models", header: "Authorization", body: { object: "list", data: [] } },
  { id: "groq", url: "https://api.groq.com/openai/v1/models", header: "Authorization", body: { object: "list", data: [] } },
  { id: "openrouter", url: "https://openrouter.ai/api/v1/key", header: "Authorization", body: { data: { label: "test" } } },
  { id: "deepseek", url: "https://api.deepseek.com/models", header: "Authorization", body: { object: "list", data: [] } },
];

describe("AI provider credential checks", () => {
  it.each(providers)("uses a read-only authenticated request for $id", async provider => {
    const request = vi.fn(async () => new Response(JSON.stringify(provider.body), { status: 200 }));
    const secret = "test-key-never-a-real-secret";
    const result = await checkAiProviderKey(provider.id, secret, request as unknown as typeof fetch);
    expect(result.ok).toBe(true);
    expect(request).toHaveBeenCalledOnce();
    const [url, options] = request.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(provider.url);
    expect(options.method).toBe("GET");
    expect(JSON.stringify(options.headers)).toContain(provider.header);
    expect(JSON.stringify(options.headers)).toContain(secret);
    expect(url).not.toContain(secret);
  });

  it.each([401, 403, 429, 500])("returns a plain failure for HTTP %i without echoing the key", async status => {
    const secret = "private-test-key";
    const request = vi.fn(async () => new Response(JSON.stringify({ error: secret }), { status }));
    const result = await checkAiProviderKey("openai", secret, request as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain(secret);
    if (status === 401) expect(result.message).toContain("مفتاح");
    if (status === 403) expect(result.message).toContain("صلاحيات");
    if (status === 429) expect(result.message).toContain("لم يُرسل أي طلب توليد");
  });

  it("does not treat a successful but malformed response as a verified key", async () => {
    const request = vi.fn(async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }));
    const result = await checkAiProviderKey("deepseek", "test-key", request as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.message).toContain("بالشكل المتوقع");
  });
});
