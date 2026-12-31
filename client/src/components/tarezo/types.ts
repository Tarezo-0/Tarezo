import type { BookChapter, Category, FlowNode, TaskState, TimingEntry } from '@shared/tarezo';
import type { ConnectionStatus, ServiceId } from '@shared/tarezo';
import type { PipEpisodeStatus } from '@shared/pippost';
import type { AiRouting } from '@shared/ai-routing';
export type Command =
 | { type: 'createProject'; title: string; category: Category; description: string }
 | { type: 'createWorkflow'; name: string; category: Category }
 | { type: 'saveWorkflow'; id: string; name: string; nodes: FlowNode[] }
 | { type: 'toggleWorkflow'; id: string }
 | { type: 'requestRun'; id: string }
 | { type: 'decideApproval'; id: string; decision: 'approved' | 'rejected' }
 | { type: 'setEmergency'; enabled: boolean }
 | { type: 'saveSettings'; ownerPhone: string; dailyBudget: number; aiRouting?: AiRouting }
 | { type: 'createDraft'; projectId: string; kind: string; brief: string }
 | { type: 'saveBook'; id: string; subtitle: string; chapters: BookChapter[] }
 | { type: 'createTimingPlan'; title: string; weekStart: string; entries: TimingEntry[] }
 | { type: 'decideTimingPlan'; id: string; decision: 'approved' | 'rejected'; removeEntryIds?: string[] }
 | { type: 'saveTaskState'; id?: string; code: string; title: string; market: string; language: string; platform: string; stage: string; primaryAgent: string; backupOne: string; backupTwo: string; attempts: number; maxAttempts: number; completed: string[]; outputs: string[]; remaining: string[]; errors: string[]; decisionNeeded?: string }
 | { type: 'setConnectionStatus'; serviceId: ServiceId; status: ConnectionStatus }
 | { type: 'checkConnection'; serviceId: ServiceId }
 | { type: 'pipSetStatus'; episodeId: string; status: PipEpisodeStatus }
 | { type: 'pipMarkSceneUploaded'; episodeId: string; sceneId: string; fileName: string }
 | { type: 'pipSaveQuality'; episodeId: string; quality: { colors: boolean; sock: boolean; noText: boolean; noLimbs: boolean; noWatermark: boolean; aspect: boolean }; madeForKids: 'yes' | 'no' }
 | { type: 'pipSavePublish'; episodeId: string; publishedUrl: string; views: number }
 | { type: 'pipGenerateEpisode'; seed: number }
 | { type: 'pipSaveTool'; id?: string; name: string; freeLimit: string; watermark: string; referenceImage: string; url: string; verified: boolean };
export type Execute = (command: Command) => Promise<void>;
