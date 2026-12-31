import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";
import {
  FlowNode,
  NodeType,
  Workflow,
  runWorkflow,
  type ConnectionState,
} from "@shared/tarezo";
import {
  Zap,
  Search,
  Bot,
  ShieldCheck,
  Send,
  Plus,
  Minus,
  Maximize,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Save,
  Play,
  X,
  GitBranch,
  SlidersHorizontal,
  StickyNote,
  Eye,
  Ban,
  LucideIcon,
} from "lucide-react";
import { Badge } from "./UI";

const icons: Record<NodeType, LucideIcon> = {
  trigger: Zap,
  research: Search,
  agent: Bot,
  review: ShieldCheck,
  publish: Send,
  condition: GitBranch,
  set: SlidersHorizontal,
  note: StickyNote,
};
const tones: Record<NodeType, string> = {
  trigger: "amber",
  research: "blue",
  agent: "purple",
  review: "green",
  publish: "gray",
  condition: "amber",
  set: "blue",
  note: "gray",
};
const types: Record<NodeType, string> = {
  trigger: "مشغّل",
  research: "بحث",
  agent: "وكيل AI",
  review: "موافقة بشرية",
  publish: "تكامل خارجي",
  condition: "شرط",
  set: "ضبط حقول",
  note: "ملاحظة",
};
const typeDefaults: Record<NodeType, { label: string; description: string }> = {
  trigger: { label: "بداية المسار", description: "طلب تشغيل يدوي" },
  research: { label: "بحث جديد", description: "مصادر مملوكة أو مرخصة" },
  agent: { label: "خطوة وكيل", description: "إعداد مسودة للمراجعة" },
  review: { label: "موافقتك أولًا", description: "مراجعة التفاصيل والتكلفة" },
  publish: { label: "نشر خارجي", description: "بانتظار ربط المنصة" },
  condition: { label: "شرط المتابعة", description: "يوقف المسار إن لم يتحقق الشرط" },
  set: { label: "ضبط حقول", description: "إعداد قيم داخلية للمسار" },
  note: { label: "ملاحظة", description: "تعليق داخلي للمالك" },
};
const connectionOptions: { id: string; label: string }[] = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "n8n", label: "n8n Community" },
  { id: "ollama", label: "Ollama" },
  { id: "youtube", label: "YouTube" },
  { id: "kdp", label: "Amazon KDP" },
  { id: "gumroad", label: "Gumroad" },
  { id: "printful", label: "Printful" },
  { id: "etsy", label: "Etsy" },
];
const outcomeTone: Record<string, string> = {
  ok: "green",
  passed: "green",
  stopped: "amber",
  blocked: "gray",
  skipped: "gray",
};
const outcomeLabels: Record<string, string> = {
  ok: "نفذت داخليًا",
  passed: "تحقق الشرط",
  stopped: "توقفت عند شرط",
  blocked: "محظورة",
  skipped: "تخطيت",
};
const runStatusLabels: Record<string, string> = {
  completed: "اكتملت",
  halted: "توقفت عند شرط",
  blocked: "محظورة عند تكامل غير مربوط",
};

export default function WorkflowCanvas({
  workflow,
  mini = false,
  connections,
  onSave,
  onRun,
  pending = false,
}: {
  workflow: Workflow;
  mini?: boolean;
  connections?: ConnectionState[];
  onSave?: (name: string, nodes: FlowNode[]) => void;
  onRun?: () => void;
  pending?: boolean;
}) {
  const [nodes, setNodes] = useState(workflow.nodes);
  const [name, setName] = useState(workflow.name);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [dragged, setDragged] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  useEffect(() => {
    setNodes(workflow.nodes);
    setName(workflow.name);
    setSelected(null);
  }, [workflow.id, workflow.version]);
  const node = nodes.find(n => n.id === selected);
  const updateNode = (patch: Partial<FlowNode>) =>
    setNodes(v => v.map(n => (n.id === selected ? { ...n, ...patch } : n)));
  const move = (id: string, offset: number) => {
    setNodes(v => {
      const i = v.findIndex(n => n.id === id);
      const j = i + offset;
      if (j < 0 || j >= v.length) return v;
      const a = [...v];
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });
  };
  const add = (type: NodeType) => {
    const d = typeDefaults[type];
    const n: FlowNode = {
      id: crypto.randomUUID(),
      type,
      label: d.label,
      description: d.description,
      ...(type === "condition"
        ? { config: { key: "جاهز", operator: "exists", value: "" } }
        : {}),
    };
    setNodes(v => [...v, n]);
    setSelected(n.id);
  };
  const configEntries: [string, string][] = node
    ? Object.entries(node.config ?? {})
    : [];
  const setConfig = (key: string, value: string) => {
    if (!node) return;
    const next = { ...(node.config ?? {}) };
    if (key.trim()) next[key] = value;
    else delete next[key];
    updateNode({ config: next });
  };
  const preview = runWorkflow(nodes, connections ?? []);
  return (
    <div className={`flow-editor ${mini ? "mini" : ""}`}>
      {!mini && (
        <div className="editor-toolbar">
          <input
            className="flow-name"
            aria-label={t("اسم المسار")}
            maxLength={120}
            value={t(name)}
            onChange={e => setName(e.target.value)}
          />
          <div className="editor-actions">
            <Badge>{t("الإصدار {0}", [workflow.version])}</Badge>
            <select
              className="field flow-add-select"
              aria-label={t("إضافة خطوة")}
              value=""
              onChange={e => {
                if (e.target.value) add(e.target.value as NodeType);
              }}
            >
              <option value="">{t("إضافة خطوة…")}</option>
              {Object.entries(types).map(([type, label]) => (
                <option key={type} value={type}>
                  {t(label)}
                </option>
              ))}
            </select>
            <button
              className="btn"
              onClick={() => setShowPreview(v => !v)}
              aria-expanded={showPreview}
            >
              <Eye size={15} />
              {t("معاينة جافة")}
            </button>
            <button
              className="btn"
              disabled={pending || !name.trim()}
              onClick={() => onSave?.(name, nodes)}
            >
              <Save size={16} />
              {t("حفظ")}
            </button>
            <button className="btn primary" disabled={pending} onClick={onRun}>
              <Play size={15} />
              {t("طلب تشغيل")}
            </button>
          </div>
        </div>
      )}
      <div className="canvas-area">
        <div className="canvas-label">
          <span className="status-dot" />
          {mini ? t("الفكرة تبدأ هنا") : t("اسحب العقد لإعادة ترتيبها")}
          <span>{t("مسار خطي · موافقة إلزامية")}</span>
        </div>
        <div className="canvas-scroll">
          <div
            className="canvas-track"
            style={
              !mini
                ? {
                    transform: `scale(${zoom})`,
                    transformOrigin: "center center",
                  }
                : undefined
            }
          >
            {(mini ? workflow.nodes : nodes).map((n, i, all) => {
              const Icon = icons[n.type];
              const disabledNode = n.enabled === false;
              return (
                <div className="flow-segment" key={n.id}>
                  <button
                    className={`flow-node ${tones[n.type]} ${selected === n.id ? "selected" : ""} ${disabledNode ? "node-disabled" : ""}`}
                    onClick={() => !mini && setSelected(n.id)}
                    draggable={!mini}
                    onDragStart={() => setDragged(n.id)}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                      e.preventDefault();
                      if (!dragged || dragged === n.id) return;
                      setNodes(v => {
                        const copy = [...v];
                        const from = copy.findIndex(x => x.id === dragged);
                        const to = copy.findIndex(x => x.id === n.id);
                        const [item] = copy.splice(from, 1);
                        copy.splice(to, 0, item);
                        return copy;
                      });
                      setDragged(null);
                    }}
                    aria-label={t("تعديل {0}", [t(n.label)])}
                  >
                    <span className="node-port right" />
                    <span className="node-symbol">
                      <Icon size={mini ? 23 : 27} strokeWidth={1.6} />
                    </span>
                    <strong>{t(n.label)}</strong>
                    <small>
                      {disabledNode ? t("معطلة") : t(types[n.type])}
                    </small>
                    {!mini && <GripVertical className="node-grip" size={13} />}
                    <span className="node-port left" />
                  </button>
                  {i < all.length - 1 && (
                    <div className="flow-connector">
                      <svg width="42" height="20" viewBox="0 0 42 20">
                        <path d="M0 10H42" stroke="#c7cfca" strokeWidth="1.5" />
                        <path
                          d="M15 6L20 10L15 14"
                          stroke="#9caaa1"
                          strokeWidth="1.5"
                          fill="none"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="canvas-bottom">
          <span>
            <ShieldCheck size={14} />
            {t("لا تنفيذ خارجي قبل الموافقة والربط")}
          </span>
          {mini ? (
            <Badge tone="green">{t("أنت صاحب القرار")}</Badge>
          ) : (
            <div className="zoom-controls">
              <button
                aria-label={t("تصغير")}
                onClick={() => setZoom(z => Math.max(0.55, z - 0.1))}
              >
                <Minus size={15} />
              </button>
              <span dir="ltr">{Math.round(zoom * 100)}%</span>
              <button
                aria-label={t("تكبير")}
                onClick={() => setZoom(z => Math.min(1.4, z + 0.1))}
              >
                <Plus size={15} />
              </button>
              <button
                aria-label={t("إعادة ضبط التكبير")}
                onClick={() => setZoom(1)}
              >
                <Maximize size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
      {!mini && showPreview && (
        <div className="node-inspector dry-run">
          <div className="inspector-title">
            <strong>{t("معاينة جافة — النتيجة المتوقعة")}</strong>
            <button
              className="icon-button"
              aria-label={t("إغلاق الإعدادات")}
              onClick={() => setShowPreview(false)}
            >
              <X size={18} />
            </button>
          </div>
          <p className="dry-run-note">
            {t(
              "هذه معاينة على العقد الحالية قبل الحفظ. لا تحفظ شيئًا ولا تنفذ أي إجراء خارجي."
            )}
          </p>
          <div className="dry-run-steps">
            {preview.steps.map((step, index) => (
              <div className="dry-run-step" key={`${step.nodeId}-${index}`}>
                <Badge tone={outcomeTone[step.outcome] ?? "gray"}>
                  {t(outcomeLabels[step.outcome] ?? step.outcome)}
                </Badge>
                <span>
                  <strong>{t(step.label)}</strong>
                  <small>{t(step.detail)}</small>
                </span>
              </div>
            ))}
          </div>
          <p className="dry-run-note">
            {t("حالة المسار المتوقعة")}:{" "}
            <Badge tone={preview.status === "completed" ? "green" : "amber"}>
              {t(runStatusLabels[preview.status] ?? preview.status)}
            </Badge>
          </p>
        </div>
      )}
      {!mini && node && (
        <div className="node-inspector">
          <div className="inspector-title">
            <strong>{t("إعدادات الخطوة")}</strong>
            <button
              className="icon-button"
              aria-label={t("إغلاق الإعدادات")}
              onClick={() => setSelected(null)}
            >
              <X size={18} />
            </button>
          </div>
          <div className="inspector-fields">
            <label>
              {t("الاسم")}
              <input
                className="field"
                maxLength={80}
                value={t(node.label)}
                onChange={e => updateNode({ label: e.target.value })}
              />
            </label>
            <label>
              {t("نوع الخطوة")}
              <select
                className="field"
                value={node.type}
                onChange={e =>
                  updateNode({ type: e.target.value as NodeType })
                }
              >
                {Object.entries(types).map(([type, label]) => (
                  <option key={type} value={type}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grow">
              {t("الوصف")}
              <input
                className="field"
                maxLength={250}
                value={t(node.description)}
                onChange={e => updateNode({ description: e.target.value })}
              />
            </label>
          </div>
          <div className="inspector-fields">
            <label>
              {t("ربط بتكامل")}
              <select
                className="field"
                value={node.connectionId ?? ""}
                onChange={e =>
                  updateNode({
                    connectionId: e.target.value || undefined,
                  } as Partial<FlowNode>)
                }
              >
                <option value="">{t("بدون ربط")}</option>
                {connectionOptions.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="inspector-check">
              <input
                type="checkbox"
                checked={node.enabled !== false}
                onChange={e => updateNode({ enabled: e.target.checked })}
              />
              {t("مفعّلة في التنفيذ")}
            </label>
          </div>
          <div className="config-editor">
            <strong>{t("إعدادات العقدة (مفتاح = قيمة)")}</strong>
            {configEntries.map(([key, value]) => (
              <div className="config-row" key={key}>
                <input
                  className="field"
                  aria-label={t("المفتاح")}
                  value={key}
                  maxLength={60}
                  onChange={e =>
                    setNodes(v =>
                      v.map(n => {
                        if (n.id !== node.id) return n;
                        const next: Record<string, string> = {};
                        for (const [k, val] of Object.entries(n.config ?? {}))
                          next[k === key ? e.target.value : k] = val;
                        return { ...n, config: next };
                      })
                    )
                  }
                />
                <input
                  className="field"
                  aria-label={t("القيمة")}
                  value={value}
                  maxLength={500}
                  onChange={e => setConfig(key, e.target.value)}
                />
                <button
                  className="icon-button"
                  aria-label={t("حذف")}
                  onClick={() => {
                    const next = { ...(node.config ?? {}) };
                    delete next[key];
                    updateNode({ config: next });
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <button
              className="btn small"
              disabled={configEntries.length >= 20}
              onClick={() => {
                const next = { ...(node.config ?? {}) };
                let name = "مفتاح";
                let i = 1;
                while (name in next) {
                  i++;
                  name = `مفتاح${i}`;
                }
                next[name] = "";
                updateNode({ config: next });
              }}
            >
              <Plus size={14} />
              {t("إضافة مفتاح")}
            </button>
            {node.type === "publish" && (
              <p className="dry-run-note">
                <Ban size={13} />{" "}
                {t(
                  "عقدة النشر تبقى محظورة حتى يوجد تكامل مربوط فعليًا. لا مفاتيح تُحفظ هنا."
                )}
              </p>
            )}
          </div>
          <div className="inspector-footer">
            <p>
              {t(
                "خطوة النشر تخطيطية حتى ربط خدمة خارجية. لا تمنح هذه الإعدادات أي صلاحيات."
              )}
            </p>
            <button className="btn small" onClick={() => move(node.id, -1)}>
              <ArrowUp size={14} />
              {t("تقديم")}
            </button>
            <button className="btn small" onClick={() => move(node.id, 1)}>
              <ArrowDown size={14} />
              {t("تأخير")}
            </button>
            <button
              className="btn small danger-text"
              disabled={nodes.length <= 1}
              onClick={() => {
                setNodes(v => v.filter(n => n.id !== node.id));
                setSelected(null);
              }}
            >
              <Trash2 size={14} />
              {t("حذف")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
