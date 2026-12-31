export type ConnectServiceId = "video-tool" | "youtube" | "meta" | "tiktok" | "kdp";
export type ConnectState = { step: number; secretCipher?: string; verifiedName?: string; updatedAt: string };
export type ConnectData = Partial<Record<ConnectServiceId, ConnectState>>;
