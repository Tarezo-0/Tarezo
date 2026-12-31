import type { AiRouting } from "./ai-routing";

export type Category = 'content' | 'books' | 'kids' | 'fashion';
export type NodeType = 'trigger' | 'research' | 'agent' | 'review' | 'publish' | 'condition' | 'set' | 'note';
export type FlowNode = { id: string; type: NodeType; label: string; description: string; config?: Record<string, string>; connectionId?: ServiceId; enabled?: boolean };
export type ServiceId = 'whatsapp' | 'n8n' | 'ollama' | 'youtube' | 'kdp' | 'gumroad' | 'printful' | 'etsy';
export type ConnectionStatus = 'not-connected' | 'planned' | 'blocked';
export type ConnectionState = { serviceId: ServiceId; status: ConnectionStatus; updatedAt: string };
export type StepOutcome = 'ok' | 'passed' | 'stopped' | 'blocked' | 'skipped';
export type ExecutionStep = { nodeId: string; type: NodeType; label: string; outcome: StepOutcome; detail: string };
export type ExecutionStatus = 'completed' | 'halted' | 'blocked';
export type Execution = { id: string; workflowId: string; workflowVersion: number; status: ExecutionStatus; steps: ExecutionStep[]; createdAt: string };
export type WorkflowRunResult = { status: ExecutionStatus; steps: ExecutionStep[] };
export type Project = { id: string; title: string; category: Category; description: string; status: 'planning' | 'active' | 'paused'; progress: number; sample?: boolean; createdAt: string };
export type Workflow = { id: string; name: string; category: Category; enabled: boolean; version: number; nodes: FlowNode[]; runs: number; updatedAt: string; sample?: boolean };
export type Approval = { id: string; title: string; description: string; kind: 'run' | 'draft'; workflowId?: string; workflowVersion?: number; projectId?: string; draftKind?: string; brief?: string; status: 'pending' | 'approved' | 'rejected' | 'stale'; cost: number; createdAt: string; decidedAt?: string; sample?: boolean };
export type Activity = { id: string; title: string; detail: string; type: 'info' | 'success' | 'warning'; createdAt: string };
export type BookChapter = { id: string; heading: string; body: string };
export type Artifact = { id: string; title: string; content: string; projectId?: string; kind: string; createdAt: string; source: 'template'; book?: { subtitle: string; brief: string; chapters: BookChapter[]; version: number; updatedAt: string } };
export type TimingEntry = { id: string; day: string; market: string; marketTime: string; moroccoTime: string; contentType: string; sourceNote: string };
export type TimingPlan = { id: string; title: string; weekStart: string; entries: TimingEntry[]; status: 'pending' | 'approved' | 'rejected'; version: number; createdAt: string; decidedAt?: string };
export type TaskState = { id: string; code: string; title: string; market: string; language: string; platform: string; stage: string; primaryAgent: string; backupOne: string; backupTwo: string; attempts: number; maxAttempts: number; completed: string[]; outputs: string[]; remaining: string[]; errors: string[]; decisionNeeded?: string; updatedAt: string };
export const serviceIds: ServiceId[] = ['whatsapp', 'n8n', 'ollama', 'youtube', 'kdp', 'gumroad', 'printful', 'etsy'];
export const categories: Record<Category, string> = { content: 'صناعة المحتوى', books: 'الكتب والقصص', kids: 'محتوى الأطفال', fashion: 'تصميم الملابس' };
export const makeNodes = (): FlowNode[] => [
 { id: 'trigger', type: 'trigger', label: 'بداية المسار', description: 'طلب تشغيل يدوي' },
 { id: 'research', type: 'research', label: 'بحث الفكرة', description: 'مصادر مملوكة أو مرخصة' },
 { id: 'agent', type: 'agent', label: 'وكيل المحتوى', description: 'إعداد مسودة للمراجعة' },
 { id: 'condition', type: 'condition', label: 'شرط المتابعة', description: 'يوقف المسار إن لم يتحقق الشرط', config: { key: 'جاهز', operator: 'exists', value: '' } },
 { id: 'review', type: 'review', label: 'موافقتك أولًا', description: 'مراجعة التفاصيل والتكلفة' },
 { id: 'publish', type: 'publish', label: 'النشر والتوزيع', description: 'بانتظار ربط المنصة' },
];
export function initialWorkspace(): Workspace {
 const time = '2026-12-26T20:00:00.000Z';
 return { revision: 0,
 projects: [
 { id: 'project-content', title: 'دقيقة تغيّر يومك', category: 'content', description: 'محتوى تحفيزي أصلي قصير، من الفكرة إلى خطة النشر.', status: 'planning', progress: 0, sample: true, createdAt: time },
 { id: 'project-kids', title: 'حكايات صغيرة', category: 'kids', description: 'قصص آمنة للأطفال مع مراجعة بشرية قبل الإنتاج والنشر.', status: 'planning', progress: 0, sample: true, createdAt: time },
 { id: 'project-books', title: 'مكتبة Tarezo', category: 'books', description: 'كتب وقصص رقمية أصلية جاهزة للتطوير خطوة بخطوة.', status: 'planning', progress: 0, sample: true, createdAt: time },
 { id: 'project-fashion', title: 'استوديو الملابس', category: 'fashion', description: 'تصاميم أصلية للطباعة عند الطلب دون مخزون مسبق.', status: 'planning', progress: 0, sample: true, createdAt: time }],
 workflows: [
 { id: 'flow-content', name: 'من فكرة إلى محتوى تحفيزي', category: 'content', enabled: false, version: 1, nodes: makeNodes(), runs: 0, updatedAt: time, sample: true },
 { id: 'flow-kids', name: 'قصة أطفال من الخيال إلى المراجعة', category: 'kids', enabled: false, version: 1, nodes: makeNodes(), runs: 0, updatedAt: time, sample: true },
 { id: 'flow-books', name: 'إنشاء كتاب وخطة إطلاق', category: 'books', enabled: false, version: 1, nodes: makeNodes(), runs: 0, updatedAt: time, sample: true },
 { id: 'flow-fashion', name: 'تصميم منتج للطباعة عند الطلب', category: 'fashion', enabled: false, version: 1, nodes: makeNodes(), runs: 0, updatedAt: time, sample: true }],
 approvals: [
 { id: 'approval-content', title: 'مراجعة مسار المحتوى التحفيزي', description: 'فحص داخلي للمسار فقط. لا توليد بالذكاء الاصطناعي ولا نشر خارجي. الخطوة التالية ربط وكيل ومراجعة الحقوق.', kind: 'run', workflowId: 'flow-content', workflowVersion: 1, status: 'pending', cost: 0, sample: true, createdAt: time },
 { id: 'approval-kids', title: 'خطة قصة للأطفال', description: 'إنشاء قالب تحريري داخلي يحدد الفكرة والفئة العمرية ومراجعة السلامة؛ ليس قصة مولدة بالذكاء الاصطناعي.', kind: 'draft', projectId: 'project-kids', draftKind: 'قصة أطفال', brief: 'قصة عن الصداقة واحترام الاختلاف للأطفال من 6 إلى 8 سنوات.', status: 'pending', cost: 0, sample: true, createdAt: time },
 { id: 'approval-fashion', title: 'مخطط مجموعة ملابس', description: 'إعداد قالب خطة داخلية لمنتج أصلي. لا إنشاء صور ولا رفع منتجات أو إنفاق.', kind: 'draft', projectId: 'project-fashion', draftKind: 'تصميم ملابس', brief: 'مجموعة ملابس بسيطة مستوحاة من الطبيعة، للطباعة عند الطلب.', status: 'pending', cost: 0, sample: true, createdAt: time }],
 activity: [{ id: 'welcome', title: 'مساحة عملك جاهزة', detail: 'أضيفت قوالب توضيحية. جميع التكاملات الخارجية متوقفة حتى الربط.', type: 'info', createdAt: time }], artifacts: [], settings: { emergencyStop: false, ownerPhone: '', dailyBudget: 0 } };
}

/**
 * Internal execution engine (n8n-inspired, Tarezo-owned). Pure and side-effect
 * free: no network, no AI calls, no spending, no publishing. A publish node or
 * any node bound to an unconnected service halts the run as "blocked".
 */
export function runWorkflow(nodes: FlowNode[], connections: ConnectionState[] = []): WorkflowRunResult {
 const connected = new Set(connections.filter(c => c.status !== 'not-connected').map(c => c.serviceId));
 const steps: ExecutionStep[] = [];
 let status: ExecutionStatus = 'completed';
 let stopped = false;
 for (const node of nodes) {
  const base = { nodeId: node.id, type: node.type, label: node.label };
  if (stopped) { steps.push({ ...base, outcome: 'skipped', detail: 'تخطي بعد توقف المسار' }); continue; }
  if (node.enabled === false) { steps.push({ ...base, outcome: 'skipped', detail: 'عقدة معطلة' }); continue; }
  if (node.type === 'publish' || (node.connectionId && !connected.has(node.connectionId as ServiceId))) {
   steps.push({ ...base, outcome: 'blocked', detail: 'تكامل غير مربوط؛ لم يُنفّذ أي إجراء خارجي' });
   status = 'blocked'; stopped = true; continue;
  }
  if (node.type === 'condition') {
   const cfg = node.config ?? {};
   const key = (cfg.key ?? '').trim();
   const operator = (cfg.operator ?? 'exists').trim() || 'exists';
   const value = cfg.value ?? '';
   let passed = false;
   if (operator === 'exists') passed = key.length > 0;
   else if (operator === 'equals') passed = key.length > 0 && value.trim().length > 0;
   else if (operator === 'notEquals') passed = !(key.length > 0 && value.trim().length > 0);
   else if (operator === 'contains') passed = key.length > 0 && value.trim().length > 0;
   if (passed) { steps.push({ ...base, outcome: 'passed', detail: 'الشرط تحقق' }); }
   else { steps.push({ ...base, outcome: 'stopped', detail: 'الشرط لم يتحقق؛ توقف المسار' }); status = 'halted'; stopped = true; }
   continue;
  }
  steps.push({ ...base, outcome: 'ok', detail: 'نفذت داخليًا دون اتصال خارجي' });
 }
 return { status, steps };
}
export type Workspace = { revision: number; projects: Project[]; workflows: Workflow[]; approvals: Approval[]; activity: Activity[]; artifacts: Artifact[]; settings: { emergencyStop: boolean; ownerPhone: string; dailyBudget: number; aiRouting?: AiRouting }; timingPlans?: TimingPlan[]; taskStates?: TaskState[]; connections?: ConnectionState[]; executions?: Execution[]; pipData?: import("./pippost").PipData; connectData?: import("./connect").ConnectData; };
