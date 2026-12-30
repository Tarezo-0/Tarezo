export type Category = 'content' | 'books' | 'kids' | 'fashion';
export type FlowNode = { id: string; type: 'trigger' | 'research' | 'agent' | 'review' | 'publish'; label: string; description: string };
export type Project = { id: string; title: string; category: Category; description: string; status: 'planning' | 'active' | 'paused'; progress: number; sample?: boolean; createdAt: string };
export type Workflow = { id: string; name: string; category: Category; enabled: boolean; version: number; nodes: FlowNode[]; runs: number; updatedAt: string; sample?: boolean };
export type Approval = { id: string; title: string; description: string; kind: 'run' | 'draft'; workflowId?: string; workflowVersion?: number; projectId?: string; draftKind?: string; brief?: string; status: 'pending' | 'approved' | 'rejected' | 'stale'; cost: number; createdAt: string; decidedAt?: string; sample?: boolean };
export type Activity = { id: string; title: string; detail: string; type: 'info' | 'success' | 'warning'; createdAt: string };
export type BookChapter = { id: string; heading: string; body: string };
export type Artifact = { id: string; title: string; content: string; projectId?: string; kind: string; createdAt: string; source: 'template'; book?: { subtitle: string; brief: string; chapters: BookChapter[]; version: number; updatedAt: string } };
export type Workspace = { revision: number; projects: Project[]; workflows: Workflow[]; approvals: Approval[]; activity: Activity[]; artifacts: Artifact[]; settings: { emergencyStop: boolean; ownerPhone: string; dailyBudget: number }; };
export const categories: Record<Category, string> = { content: 'صناعة المحتوى', books: 'الكتب والقصص', kids: 'محتوى الأطفال', fashion: 'تصميم الملابس' };
export const makeNodes = (): FlowNode[] => [
 { id: 'trigger', type: 'trigger', label: 'بداية المسار', description: 'طلب تشغيل يدوي' },
 { id: 'research', type: 'research', label: 'بحث الفكرة', description: 'مصادر مملوكة أو مرخصة' },
 { id: 'agent', type: 'agent', label: 'وكيل المحتوى', description: 'إعداد مسودة للمراجعة' },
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
