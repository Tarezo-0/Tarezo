export type ConnectServiceId = "video-tool" | "dreamina" | "wan22" | "capcut" | "opencut" | "gemini" | "openai" | "groq" | "openrouter" | "deepseek" | "youtube" | "meta" | "tiktok" | "kdp";
export type ConnectState = { step: number; secretCipher?: string; verifiedName?: string; updatedAt: string };
export type ConnectData = Partial<Record<ConnectServiceId, ConnectState>>;
