import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { FlowNode, Workflow } from "@shared/tarezo";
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
  LucideIcon,
} from "lucide-react";
import { Badge } from "./UI";

const icons: Record<FlowNode["type"], LucideIcon> = {
  trigger: Zap,
  research: Search,
  agent: Bot,
  review: ShieldCheck,
  publish: Send,
};
const tones: Record<FlowNode["type"], string> = {
  trigger: "amber",
  research: "blue",
  agent: "purple",
  review: "green",
  publish: "gray",
};
const types: Record<FlowNode["type"], string> = {
  trigger: "مشغّل",
  research: "بحث",
  agent: "وكيل AI",
  review: "موافقة بشرية",
  publish: "تكامل خارجي",
};
export default function WorkflowCanvas({
  workflow,
  mini = false,
  onSave,
  onRun,
  pending = false,
}: {
  workflow: Workflow;
  mini?: boolean;
  onSave?: (name: string, nodes: FlowNode[]) => void;
  onRun?: () => void;
  pending?: boolean;
}) {
  const [nodes, setNodes] = useState(workflow.nodes);
  const [name, setName] = useState(workflow.name);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [dragged, setDragged] = useState<string | null>(null);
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
  const add = () => {
    const n: FlowNode = {
      id: crypto.randomUUID(),
      type: "agent",
      label: "خطوة جديدة",
      description: "حدد وظيفة هذه الخطوة",
    };
    setNodes(v => [...v, n]);
    setSelected(n.id);
  };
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
            <button className="btn" onClick={add} disabled={nodes.length >= 12}>
              <Plus size={16} />
              {t("إضافة خطوة")}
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
              return (
                <div className="flow-segment" key={n.id}>
                  <button
                    className={`flow-node ${tones[n.type]} ${selected === n.id ? "selected" : ""}`}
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
                    <small>{t(types[n.type])}</small>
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
                  updateNode({ type: e.target.value as FlowNode["type"] })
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
