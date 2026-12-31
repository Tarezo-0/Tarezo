export const AI_PROVIDER_IDS = ["gemini", "openai", "groq", "openrouter", "deepseek"] as const;
export type AiProviderId = (typeof AI_PROVIDER_IDS)[number];

export const AI_PROVIDER_LABELS: Record<AiProviderId, string> = {
  gemini: "Gemini",
  openai: "OpenAI",
  groq: "Groq",
  openrouter: "OpenRouter",
  deepseek: "DeepSeek",
};

export const AI_TASK_IDS = ["pipScenario", "books", "quickTasks"] as const;
export type AiTaskId = (typeof AI_TASK_IDS)[number];

export const AI_TASK_LABELS: Record<AiTaskId, string> = {
  pipScenario: "سيناريو Pip Post",
  books: "كتابة الكتب",
  quickTasks: "المهام السريعة",
};

export type AiTaskRoute = {
  provider: AiProviderId;
  modelId: string;
  fallbackProvider: AiProviderId;
  fallbackModelId: string;
};

export type AiRouting = Record<AiTaskId, AiTaskRoute>;

export const DEFAULT_AI_ROUTING: AiRouting = {
  pipScenario: { provider: "gemini", modelId: "", fallbackProvider: "openrouter", fallbackModelId: "" },
  books: { provider: "openai", modelId: "", fallbackProvider: "deepseek", fallbackModelId: "" },
  quickTasks: { provider: "groq", modelId: "", fallbackProvider: "openrouter", fallbackModelId: "" },
};
