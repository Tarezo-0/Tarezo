import type { BookChapter, Category, FlowNode } from '@shared/tarezo';
export type Command =
 | { type: 'createProject'; title: string; category: Category; description: string }
 | { type: 'createWorkflow'; name: string; category: Category }
 | { type: 'saveWorkflow'; id: string; name: string; nodes: FlowNode[] }
 | { type: 'toggleWorkflow'; id: string }
 | { type: 'requestRun'; id: string }
 | { type: 'decideApproval'; id: string; decision: 'approved' | 'rejected' }
 | { type: 'setEmergency'; enabled: boolean }
 | { type: 'saveSettings'; ownerPhone: string; dailyBudget: number }
 | { type: 'createDraft'; projectId: string; kind: string; brief: string }
 | { type: 'saveBook'; id: string; subtitle: string; chapters: BookChapter[] };
export type Execute = (command: Command) => Promise<void>;
