import { describe, expect, it, vi } from "vitest";
import { AI_PROVIDER_IDS, DEFAULT_AI_ROUTING, type AiProviderId } from "../shared/ai-routing";
import { checkAiProviderKey, resolveAiTaskModel, runAiProviderGenerationTest } from "./connect";

const providers: { id: AiProviderId; url: string; header: string; body: unknown }[] = [
  { id: "gemini", url: "https://generativelanguage.googleapis.com/v1beta/models", header: "x-goog-api-key", body: { models: [] } },
  { id: "openai", url: "https://api.openai.com/v1/models", header: "Authorization", body: { object: "list", data: [] } },
  { id: "groq", url: "https://api.groq.com/openai/v1/models", header: "Authorization", body: { object: "list", data: [] } },
  { id: "openrouter", url: "https://openrouter.ai/api/v1/key", header: "Authorization", body: { data: { label: "test" } } },
  { id: "deepseek", url: "https://api.deepseek.com/models", header: "Authorization", body: { object: "list", data: [] } },
];

const generationCases: {
  id: AiProviderId;
  modelId: string;
  url: string;
  response: unknown;
  reported: string;
  outputLimit: (body: Record<string, unknown>) => number;
}[] = [
  {
    id: "gemini", modelId: "gemini-2.5-flash", url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    response: { modelVersion: "gemini-2.5-flash-001", candidates: [{ content: { parts: [{ text: "OK" }] } }] }, reported: "gemini-2.5-flash-001",
    outputLimit: body => (body.generationConfig as { maxOutputTokens: number }).maxOutputTokens,
  },
  {
    id: "openai", modelId: "gpt-4o-mini", url: "https://api.openai.com/v1/responses",
    response: { model: "gpt-4o-mini-2024-07-18", output: [{ type: "message", content: [{ type: "output_text", text: "OK" }] }] }, reported: "gpt-4o-mini-2024-07-18",
    outputLimit: body => body.max_output_tokens as number,
  },
  {
    id: "groq", modelId: "llama-3.3-70b-versatile", url: "https://api.groq.com/openai/v1/chat/completions",
    response: { model: "llama-3.3-70b-versatile", choices: [{ message: { content: "OK" } }] }, reported: "llama-3.3-70b-versatile",
    outputLimit: body => body.max_completion_tokens as number,
  },
  {
    id: "openrouter", modelId: "openai/gpt-4o-mini", url: "https://openrouter.ai/api/v1/chat/completions",
    response: { model: "openai/gpt-4o-mini-2024-07-18", choices: [{ message: { content: "OK" } }] }, reported: "openai/gpt-4o-mini-2024-07-18",
    outputLimit: body => body.max_tokens as number,
  },
  {
    id: "deepseek", modelId: "deepseek-chat", url: "https://api.deepseek.com/chat/completions",
    response: { model: "deepseek-chat", choices: [{ message: { content: "OK" } }] }, reported: "deepseek-chat",
    outputLimit: body => body.max_tokens as number,
  },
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

describe("small AI provider generation test", () => {
  it.each(generationCases)("sends one bounded request to $id and reads its reported model", async testCase => {
    const request = vi.fn(async () => new Response(JSON.stringify(testCase.response), { status: 200 }));
    const secret = "mock-only-secret-never-a-real-key";
    const result = await runAiProviderGenerationTest(testCase.id, testCase.modelId, secret, request as unknown as typeof fetch);
    expect(result.ok).toBe(true);
    expect(result.modelReported).toBe(testCase.reported);
    expect(JSON.stringify(result)).not.toContain("OK");
    expect(result).not.toHaveProperty("text");
    expect(request).toHaveBeenCalledOnce();
    const [url, options] = request.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(testCase.url);
    expect(options.method).toBe("POST");
    expect(options.signal).toBeDefined();
    expect(JSON.stringify(options.headers)).toContain(secret);
    expect(url).not.toContain(secret);
    const requestBody = JSON.parse(String(options.body)) as Record<string, unknown>;
    expect(testCase.outputLimit(requestBody)).toBe(16);
    expect(JSON.stringify(requestBody)).not.toContain(secret);
  });

  it.each([401, 402, 403, 404, 429, 500])("explains HTTP %i without exposing the provider body and never retries", async status => {
    const secret = "mock-secret-do-not-return";
    const request = vi.fn(async () => new Response(JSON.stringify({ error: secret, message: "private provider details" }), { status }));
    const result = await runAiProviderGenerationTest("groq", "mock-model", secret, request as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain(secret);
    expect(result.message).not.toContain("private provider details");
    expect(request).toHaveBeenCalledOnce();
    expect(result.modelReported).toBeNull();
    if (status === 429) expect(result.message).toContain("لم تتم إعادة المحاولة");
    if (status === 404) expect(result.message).toContain("معرّف الموديل");
  });

  it("requires generated text, does not claim a missing model ID, and never returns the text", async () => {
    const request = vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "OK" }] } }] }), { status: 200 }));
    const result = await runAiProviderGenerationTest("gemini", "mock-model", "mock-only-key", request as unknown as typeof fetch);
    expect(result).toEqual({ ok: true, message: "نجح اختبار التوليد الصغير مع Gemini. لم نحتفظ بالنص المُولّد.", modelReported: null });
    expect(JSON.stringify(result)).not.toContain("OK");
  });

  it("rejects a 200 response without generated text", async () => {
    const request = vi.fn(async () => new Response(JSON.stringify({ model: "some-model", choices: [{ message: { content: "" } }] }), { status: 200 }));
    const result = await runAiProviderGenerationTest("deepseek", "some-model", "mock-only-key", request as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.message).toContain("لم يظهر نص توليد صالح");
    expect(result.modelReported).toBeNull();
  });

  it("returns a safe failure when the network request throws", async () => {
    const request = vi.fn(async () => { throw new Error("secret or provider body must not leak"); });
    const result = await runAiProviderGenerationTest("openai", "mock-model", "mock-only-key", request as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain("secret");
    expect(request).toHaveBeenCalledOnce();
  });
});

describe("server-owned AI task routing", () => {
  it("selects only the configured primary or fallback model for that provider", () => {
    const routing = structuredClone(DEFAULT_AI_ROUTING);
    routing.pipScenario.modelId = "gemini-test-model";
    routing.books.fallbackModelId = "deepseek-test-model";
    expect(resolveAiTaskModel(routing, "pipScenario", "gemini")).toMatchObject({ ok: true, modelId: "gemini-test-model", source: "primary" });
    expect(resolveAiTaskModel(routing, "books", "deepseek")).toMatchObject({ ok: true, modelId: "deepseek-test-model", source: "fallback" });
    expect(resolveAiTaskModel(routing, "books", "groq")).toMatchObject({ ok: false });
    expect(resolveAiTaskModel(routing, "quickTasks", "groq")).toMatchObject({ ok: false, message: expect.stringContaining("معرّف موديل") });
  });

  it("covers only the five configured providers", () => {
    expect(AI_PROVIDER_IDS).toEqual(["gemini", "openai", "groq", "openrouter", "deepseek"]);
  });
});
