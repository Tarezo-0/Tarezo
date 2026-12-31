import { t, tSystem, dateLocale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import {
  Workspace,
  Workflow,
  Approval,
  Project,
  BookChapter,
  categories,
} from "@shared/tarezo";
import {
  Activity,
  ArrowUpLeft,
  ArrowLeft,
  Plus,
  Workflow as WorkflowIcon,
  FolderKanban,
  ShieldCheck,
  Clock3,
  DollarSign,
  Play,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  MoreHorizontal,
  CirclePause,
  Search,
  Bot,
  Sparkles,
  BookOpen,
  Shirt,
  Clapperboard,
  Download,
  Filter,
  FileText,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { Badge, IconBox, SectionHead, Empty, Modal, categoryIcon } from "./UI";
import WorkflowCanvas from "./WorkflowCanvas";
import { DashboardWidgets } from "./DashboardWidgets";
import type { Execute } from "./types";

type Props = {
  data: Workspace;
  navigate: (path: string) => void;
  execute: Execute;
  pending: boolean;
  onCreate: (kind: "project" | "workflow" | "draft") => void;
  onApproval: (a: Approval) => void;
  onProject: (p: Project) => void;
};
const tones = {
  content: "purple",
  books: "blue",
  kids: "amber",
  fashion: "rose",
};
export function FlowTable({
  flows,
  navigate,
  execute,
  pending,
}: {
  flows: Workflow[];
  navigate: Props["navigate"];
  execute: Execute;
  pending: boolean;
}) {
  return (
    <div className="table-scroll">
      <table className="flow-table">
        <thead>
          <tr>
            <th>{t("اسم سير العمل")}</th>
            <th>{t("الحالة")}</th>
            <th>{t("التشغيلات الداخلية")}</th>
            <th>{t("التحكم")}</th>
          </tr>
        </thead>
        <tbody>
          {flows.map(f => (
            <tr key={f.id}>
              <td>
                <button
                  className="flow-table-name"
                  onClick={() => navigate(`/workflows?flow=${f.id}`)}
                >
                  <IconBox
                    icon={categoryIcon[f.category]}
                    tone={tones[f.category]}
                    size={36}
                  />
                  <span>
                    <strong>{t(f.name)}</strong>
                    <small>
                      {t(categories[f.category])}
                      <span>·</span>
                      {t("{0} خطوات", [f.nodes.length])}
                    </small>
                  </span>
                </button>
              </td>
              <td>
                <Badge tone={f.enabled ? "green" : "gray"}>
                  <span className={`tiny-dot ${f.enabled ? "green" : ""}`} />
                  {f.enabled ? t("جاهز للمراجعة") : t("مسودة")}
                </Badge>
              </td>
              <td className="numeric">
                {String(f.runs).padStart(2, "0")}
                <small>{t("دون نشر خارجي")}</small>
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="icon-button"
                    aria-label={t("طلب تشغيل {0}", [t(f.name)])}
                    title={t("إرسال طلب موافقة")}
                    disabled={pending}
                    onClick={() => execute({ type: "requestRun", id: f.id })}
                  >
                    <Play size={15} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label={t("تحرير {0}", [t(f.name)])}
                    onClick={() => navigate(`/workflows?flow=${f.id}`)}
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Dashboard(p: Props) {
  const { data, navigate, onCreate, onApproval } = p;
  const waiting = data.approvals.filter(a => a.status === "pending");
  const baseStats = [
    {
      id: "projects",
      label: "المشاريع",
      value: data.projects.length,
      sub: "أفكارك في مكان واحد",
      icon: FolderKanban,
      tone: "green",
      path: "/projects",
    },
    {
      id: "workflows",
      label: "سير العمل",
      value: data.workflows.length,
      sub: "من الفكرة إلى التنفيذ",
      icon: WorkflowIcon,
      tone: "purple",
      path: "/workflows",
    },
    {
      id: "approvals",
      label: "بانتظار موافقتك",
      value: waiting.length,
      sub: "القرار الأخير لك دائمًا",
      icon: ShieldCheck,
      tone: "amber",
      path: "/approvals",
    },
    {
      id: "revenue",
      label: "الإيرادات المسجلة",
      value: "$0.00",
      sub: "لم يُربط مصدر مالي بعد",
      icon: DollarSign,
      tone: "blue",
      path: "/revenue",
    },
  ];
  const statIds = baseStats.map(s => s.id);
  const statsKey = "tarezo-dashboard-stat-order";
  const [statOrder, setStatOrder] = useState<string[]>(statIds);
  const [statsHydrated, setStatsHydrated] = useState(false);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(statsKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const clean = parsed.filter(
            (x): x is string => typeof x === "string" && statIds.includes(x)
          );
          setStatOrder([
            ...clean,
            ...statIds.filter(id => !clean.includes(id)),
          ]);
        }
      }
    } catch {}
    setStatsHydrated(true);
    // Hydrate once from the browser preference; statsKey is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!statsHydrated) return;
    try {
      window.localStorage.setItem(statsKey, JSON.stringify(statOrder));
    } catch {}
  }, [statOrder, statsHydrated]);
  const moveStat = (id: string, dir: -1 | 1) =>
    setStatOrder(prev => {
      const i = prev.indexOf(id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const stats = statOrder
    .map(id => baseStats.find(s => s.id === id))
    .filter((s): s is (typeof baseStats)[number] => Boolean(s));
  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            {t("مساحة عملك الخاصة")}
          </div>
          <h1>
            {t("أفكارك تعمل. ")}
            <span>{t("وأنت تقود.")}</span>
          </h1>
          <p>{t("راقب مشاريعك، نظّم وكلاءك، وحوّل كل فكرة إلى مسار واضح.")}</p>
        </div>
        <button className="btn primary" onClick={() => onCreate("workflow")}>
          <Plus size={18} />
          {t("إنشاء سير عمل")}
        </button>
      </div>
      <div className="overview-banner">
        <div className="banner-icon">
          <ShieldCheck size={22} />
        </div>
        <div>
          <strong>{t("أتمتة ذكية، تحت سيطرتك.")}</strong>
          <p>
            {t(
              "لا خطوة تنفيذية دون موافقتك. ربط واتساب والمنصات الخارجية هو خطوتك التالية."
            )}
          </p>
        </div>
        <button onClick={() => navigate("/integrations")}>
          {t("إعداد التكاملات")}
          <ArrowLeft size={16} />
        </button>
        <div className="banner-orbit one" />
        <div className="banner-orbit two" />
      </div>
      <div className="stats-row">
        {stats.map(s => (
          <div className="stat-wrap" key={s.id}>
            <button
              type="button"
              className="stat-card stat-card-link"
              onClick={() => navigate(s.path)}
              aria-label={t(s.label)}
            >
              <div className="stat-top">
                <span>{t(s.label)}</span>
                <IconBox icon={s.icon} tone={s.tone} size={35} />
              </div>
              <div className="stat-value" dir="ltr">
                {typeof s.value === "number"
                  ? String(s.value).padStart(2, "0")
                  : s.value}
              </div>
              <div className="stat-bottom">
                {t(s.sub)}
                {s.label === "بانتظار موافقتك" && (
                  <span className="pending-pulse" />
                )}
              </div>
            </button>
            <div className="stat-move">
              <button
                type="button"
                className="stat-move-btn"
                disabled={statOrder.indexOf(s.id) === 0}
                onClick={() => moveStat(s.id, -1)}
                aria-label={t("تقديم")}
                title={t("تقديم")}
              >
                <ChevronUp size={13} />
              </button>
              <button
                type="button"
                className="stat-move-btn"
                disabled={statOrder.indexOf(s.id) === statOrder.length - 1}
                onClick={() => moveStat(s.id, 1)}
                aria-label={t("تأخير")}
                title={t("تأخير")}
              >
                <ChevronDown size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-columns">
        <div className="dashboard-main">
          <section className="panel flow-preview-panel">
            <SectionHead
              title={t("من الفكرة إلى مسار عمل")}
              subtitle={t("نظرة على أول سير عمل في مساحتك")}
              action={t("فتح المحرر")}
              onAction={() => navigate("/workflows")}
            />
            <WorkflowCanvas workflow={data.workflows[0]} mini />
            <div className="flow-preview-footer">
              <span>
                <WorkflowIcon size={14} />
                {t(data.workflows[0].name)}
              </span>
              <button
                className="text-button"
                onClick={() =>
                  navigate(`/workflows?flow=${data.workflows[0].id}`)
                }
              >
                {t("تخصيص المسار")}
                <ArrowUpLeft size={14} />
              </button>
            </div>
          </section>
        </div>
      </div>
      <DashboardWidgets
        data={data}
        navigate={navigate}
        execute={p.execute}
        pending={p.pending}
        onApproval={onApproval}
        onProject={p.onProject}
      />
      <div className="page-footnote">
        <span>
          <span className="status-dot" />
          {t("بوابة الموافقة إلزامية")}
        </span>
        <span>{t("قوالب البداية توضيحية · الوكلاء والمنصات لم تُربط بعد")}</span>
        <span dir="ltr">TAREZO WORKSPACE / V1.0</span>
      </div>
    </>
  );
}
export function Projects(p: Props) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const list = p.data.projects.filter(
    x =>
      (filter === "all" || x.category === filter) &&
      `${x.title} ${x.description} ${t(x.title)} ${t(x.description)}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );
  return (
    <>
      <PageHeading
        label={t("مساحة البناء")}
        title={t("مشاريعك، من الفكرة إلى الأثر.")}
        detail={t(
          "مساحة مستقلة لكل فكرة. أنت تختار الاتجاه، وTarezo ينظّم الخطوات."
        )}
        action={t("مشروع جديد")}
        onAction={() => p.onCreate("project")}
      />
      <div className="list-toolbar">
        <div className="filter-tabs">
          {[["all", "كل المشاريع"], ...Object.entries(categories)].map(
            ([k, v]) => (
              <button
                className={filter === k ? "active" : ""}
                onClick={() => setFilter(k)}
                key={k}
              >
                {t(v)}
              </button>
            )
          )}
        </div>
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder={t("البحث عن مشروع…")}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="project-grid">
        {list.map(x => (
          <article className="project-card" key={x.id}>
            <div className="project-card-top">
              <IconBox
                icon={categoryIcon[x.category]}
                tone={tones[x.category]}
                size={49}
              />
              <Badge>{x.sample ? t("فكرة توضيحية") : t("قيد التخطيط")}</Badge>
            </div>
            <small className="project-category">
              {t(categories[x.category])}
            </small>
            <h2>{t(x.title)}</h2>
            <p>
              {t(x.description || "أضف تفاصيل مشروعك وابدأ بتخطيط أول مسار.")}
            </p>
            <div className="project-progress">
              <span>{t("مرحلة التخطيط")}</span>
              <strong>{x.progress}%</strong>
              <div>
                <span style={{ width: `${x.progress}%` }} />
              </div>
            </div>
            <div className="project-card-bottom">
              <span>
                <span className="tiny-dot" />
                {t("لم يبدأ الإنتاج")}
              </span>
              <button className="text-button" onClick={() => p.onProject(x)}>
                {t("فتح المشروع")}
                <ArrowUpLeft size={16} />
              </button>
            </div>
          </article>
        ))}
        <button
          className="new-project-card"
          onClick={() => p.onCreate("project")}
        >
          <span>
            <Plus size={27} />
          </span>
          <h3>{t("فكرتك التالية تبدأ هنا")}</h3>
          <p>{t("أضف مشروعًا جديدًا لمساحتك")}</p>
        </button>
      </div>
      {!list.length && (
        <Empty
          title={t("لا توجد نتائج")}
          detail={t("جرّب كلمة أخرى أو أضف مشروعًا جديدًا.")}
        />
      )}
    </>
  );
}
export function Workflows(p: Props & { selectedId?: string }) {
  const executionStatusLabel: Record<string, string> = {
    completed: "اكتملت",
    halted: "توقفت عند شرط",
    blocked: "محظورة عند تكامل غير مربوط",
  };
  const stepOutcomeLabel: Record<string, string> = {
    ok: "نفذت داخليًا",
    passed: "تحقق الشرط",
    stopped: "توقفت عند شرط",
    blocked: "محظورة",
    skipped: "تخطيت",
  };
  const [filter, setFilter] = useState("all");
  const selected = p.data.workflows.find(f => f.id === p.selectedId);
  if (selected)
    return (
      <>
        <div className="back-row">
          <button
            className="text-button"
            onClick={() => p.navigate("/workflows")}
          >
            <ArrowLeft size={15} />
            {t("كل مسارات العمل")}
          </button>
          <Badge tone="amber">
            {t("تحرير المسار يلغي موافقات الإصدار السابق")}
          </Badge>
        </div>
        <PageHeading
          label={t("محرر سير العمل")}
          title={t(selected.name)}
          detail={t(
            "رتّب الخطوات، خصّص كل عقدة، ثم أرسل طلبًا للمراجعة. هذا محرر خطي داخلي وليس محرك n8n مدمجًا."
          )}
        />
        <div className="panel">
          <WorkflowCanvas
            workflow={selected}
            connections={p.data.connections ?? []}
            onSave={(name, nodes) =>
              p.execute({ type: "saveWorkflow", id: selected.id, name, nodes })
            }
            onRun={() => p.execute({ type: "requestRun", id: selected.id })}
            pending={p.pending}
          />
        </div>
        <div className="panel execution-panel">
          <h3>{t("سجل تنفيذات هذا المسار")}</h3>
          <p className="dry-run-note">
            {t(
              "كل تنفيذ داخلي مسجل هنا بخطواته وحالته. لا تنفيذ خارجي ولا نشر من هذا السجل."
            )}
          </p>
          {(p.data.executions ?? [])
            .filter(execution => execution.workflowId === selected.id)
            .slice(0, 10)
            .map(execution => (
              <div className="execution-row" key={execution.id}>
                <Badge
                  tone={
                    execution.status === "completed"
                      ? "green"
                      : execution.status === "halted"
                        ? "amber"
                        : "gray"
                  }
                >
                  {t(executionStatusLabel[execution.status] ?? execution.status)}
                </Badge>
                <span>
                  <strong>
                    {t("الإصدار {0}", [execution.workflowVersion])}
                  </strong>
                  <small>
                    {new Date(execution.createdAt).toLocaleString(
                      dateLocale()
                    )}{" "}
                    ·{" "}
                    {execution.steps
                      .map(step => `${t(step.label)}: ${t(stepOutcomeLabel[step.outcome] ?? step.outcome)}`)
                      .join(" ← ")}
                  </small>
                </span>
              </div>
            ))}
          {!(p.data.executions ?? []).some(
            execution => execution.workflowId === selected.id
          ) && (
            <p className="dry-run-note">
              {t(
                "لا تنفيذات بعد. اطلب تشغيلًا ثم وافق عليه لتسجيل أول تنفيذ داخلي."
              )}
            </p>
          )}
        </div>
        <div className="editor-notes">
          <div className="panel">
            <ShieldCheck size={23} />
            <h3>{t("الموافقة ليست قابلة للتجاوز")}</h3>
            <p>
              {t(
                "طلب التشغيل يُسجّل في مركز الموافقات. الموافقة الحالية تسمح بفحص داخلي فقط؛ لا نشر ولا استدعاء AI غير مربوط."
              )}
            </p>
            <button
              className="text-button"
              onClick={() => p.navigate("/approvals")}
            >
              {t("فتح مركز الموافقات")}
              <ArrowUpLeft size={15} />
            </button>
          </div>
          <div className="panel">
            <Bot size={23} />
            <h3>{t("الخطوة التالية: ربط الوكلاء")}</h3>
            <p>
              {t(
                "حدد مزودًا مناسبًا، واختبر جودة المخرجات والتكلفة قبل تمكين إنتاج فعلي. لا وصول تلقائي للكود أو الأموال."
              )}
            </p>
            <button
              className="text-button"
              onClick={() => p.navigate("/integrations")}
            >
              {t("إعداد التكاملات")}
              <ArrowUpLeft size={15} />
            </button>
          </div>
        </div>
      </>
    );
  return (
    <>
      <PageHeading
        label={t("محرك الأتمتة")}
        title={t("كل خطوة، في مسار واضح.")}
        detail={t("ابنِ مساراتك بصريًا وراجع كل إجراء قبل تنفيذه.")}
        action={t("سير عمل جديد")}
        onAction={() => p.onCreate("workflow")}
      />
      <div className="list-toolbar">
        <div className="filter-tabs">
          {[
            ["all", "كل المسارات"],
            ["ready", "جاهزة للمراجعة"],
            ["draft", "المسودات"],
          ].map(([k, v]) => (
            <button
              key={k}
              className={filter === k ? "active" : ""}
              onClick={() => setFilter(k)}
            >
              {t(v)}
            </button>
          ))}
        </div>
        <Badge tone="green">
          <ShieldCheck size={12} />
          {t("موافقة لكل تشغيل")}
        </Badge>
      </div>
      <div className="workflow-grid">
        {p.data.workflows
          .filter(
            f =>
              filter === "all" || (filter === "ready" ? f.enabled : !f.enabled)
          )
          .map(f => (
            <article className="workflow-card panel" key={f.id}>
              <div className="workflow-card-heading">
                <IconBox
                  icon={categoryIcon[f.category]}
                  tone={tones[f.category]}
                  size={44}
                />
                <div>
                  <h2>{t(f.name)}</h2>
                  <p>
                    {t("{0} · الإصدار {1}", [
                      t(categories[f.category]),
                      f.version,
                    ])}
                  </p>
                </div>
                <button
                  className={`toggle ${f.enabled ? "on" : ""}`}
                  role="switch"
                  aria-checked={f.enabled}
                  aria-label={t("إعداد {0} للمراجعة", [t(f.name)])}
                  disabled={p.pending}
                  onClick={() =>
                    p.execute({ type: "toggleWorkflow", id: f.id })
                  }
                >
                  <span />
                </button>
              </div>
              <WorkflowCanvas mini workflow={f} />
              <div className="workflow-card-bottom">
                <Badge tone={f.enabled ? "green" : "gray"}>
                  {f.enabled ? t("جاهز للمراجعة") : t("مسودة")}
                </Badge>
                <span>{t("{0} فحص داخلي", [f.runs])}</span>
                {(() => {
                  const last = (p.data.executions ?? []).find(
                    execution => execution.workflowId === f.id
                  );
                  return last ? (
                    <Badge
                      tone={
                        last.status === "completed"
                          ? "green"
                          : last.status === "halted"
                            ? "amber"
                            : "gray"
                      }
                    >
                      {t("آخر تنفيذ")}: {t(executionStatusLabel[last.status] ?? last.status)}
                    </Badge>
                  ) : null;
                })()}
                <button
                  className="btn small"
                  onClick={() => p.navigate(`/workflows?flow=${f.id}`)}
                >
                  {t("فتح المحرر")}
                  <ArrowUpLeft size={14} />
                </button>
              </div>
            </article>
          ))}
      </div>
    </>
  );
}
export function Approvals(p: Props) {
  const [filter, setFilter] = useState("pending");
  const counts = p.data.approvals.filter(a => a.status === "pending").length;
  const status: Record<string, string> = {
    pending: "بانتظار قرارك",
    approved: "موافق عليه",
    rejected: "غير موافق",
    stale: "إصدار قديم",
  };
  const list = p.data.approvals.filter(
    a => filter === "all" || a.status === filter
  );
  return (
    <>
      <PageHeading
        label={t("أنت صاحب القرار")}
        title={t("الموافقة أولًا. التنفيذ ثانيًا.")}
        detail={t(
          "راجع الإجراء والهدف والتكلفة قبل أن تقرر. لا يُعدّ قبول الطلب نشرًا على أي منصة."
        )}
      />
      <div className="approval-notice">
        <ShieldCheck size={22} />
        <div>
          <strong>{t("{0} طلبات بانتظارك", [counts])}</strong>
          <p>
            {t(
              "واتساب غير مربوط بعد. يمكنك اتخاذ القرار هنا، ولا يرسل الموقع رسائل تلقائية حاليًا."
            )}
          </p>
        </div>
        <button
          className="text-button"
          onClick={() => p.navigate("/integrations")}
        >
          {t("إعداد واتساب")}
          <ArrowUpLeft size={15} />
        </button>
      </div>
      <div className="filter-tabs page-tabs">
        {[
          ["pending", "بانتظار المراجعة"],
          ["approved", "موافق عليها"],
          ["rejected", "غير موافق عليها"],
          ["all", "كل الطلبات"],
        ].map(([k, v]) => (
          <button
            key={k}
            className={filter === k ? "active" : ""}
            onClick={() => setFilter(k)}
          >
            {t(v)}
            {k === "pending" && <span>{counts}</span>}
          </button>
        ))}
      </div>
      <div className="approval-grid">
        {list.map(a => (
          <article className="panel approval-card" key={a.id}>
            <div className="approval-card-top">
              <IconBox
                icon={a.kind === "run" ? WorkflowIcon : FileText}
                tone={a.kind === "run" ? "green" : "purple"}
              />
              <Badge
                tone={
                  a.status === "pending"
                    ? "amber"
                    : a.status === "approved"
                      ? "green"
                      : "gray"
                }
              >
                {t(status[a.status])}
              </Badge>
            </div>
            <h2>{tSystem(a.title)}</h2>
            <p>{tSystem(a.description)}</p>
            <dl>
              <div>
                <dt>{t("نوع الإجراء")}</dt>
                <dd>
                  {a.kind === "run"
                    ? t("فحص مسار داخلي")
                    : t("قالب مسودة داخلي")}
                </dd>
              </div>
              <div>
                <dt>{t("التكلفة")}</dt>
                <dd dir="ltr">${a.cost.toFixed(2)}</dd>
              </div>
              <div>
                <dt>{t("التنفيذ الخارجي")}</dt>
                <dd>{t("غير مفعّل")}</dd>
              </div>
            </dl>
            <div className="approval-card-bottom">
              <small>
                {a.sample
                  ? t("مقترح توضيحي قابل للمراجعة")
                  : new Date(a.createdAt).toLocaleDateString(dateLocale())}
              </small>
              <button className="btn small" onClick={() => p.onApproval(a)}>
                {a.status === "pending"
                  ? t("مراجعة واتخاذ القرار")
                  : t("عرض التفاصيل")}
                <ArrowUpLeft size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!list.length && (
        <div className="panel">
          <Empty
            title={t("لا توجد طلبات هنا")}
            detail={t("طلبات التشغيل والمسودات الجديدة ستظهر هنا قبل التنفيذ.")}
            icon={ShieldCheck}
            action={t("عرض سير العمل")}
            onAction={() => p.navigate("/workflows")}
          />
        </div>
      )}
    </>
  );
}
const fileName = (title: string) =>
  title.replace(/[\\/:*?"<>|]/g, "-").trim() || "tarezo-manuscript";
const downloadText = (content: string, title: string, extension: "txt" | "md", type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName(title)}.${extension}`;
  a.click();
  URL.revokeObjectURL(url);
};
const renderBookText = (
  title: string,
  subtitle: string,
  brief: string,
  chapters: BookChapter[],
  markdown = false
) => {
  const lines: string[] = [];
  lines.push(markdown ? `# ${title}` : title);
  if (subtitle.trim()) lines.push(markdown ? `## ${subtitle.trim()}` : subtitle.trim());
  lines.push("", t("مصدر هذا المخطوط: هيكل تحريري من موجز المالك (template) — يحتاج كتابة بشرية كاملة قبل النشر أو البيع."), t("موجز المالك: {0}", [brief]), "");
  chapters.forEach((chapter, index) => {
    const heading = t("الفصل {0}: {1}", [index + 1, chapter.heading]);
    lines.push(markdown ? `## ${heading}` : heading, chapter.body, "");
  });
  lines.push(
    t("قائمة مراجعة قبل أي نشر:"),
    t("- راجع كل فصل لغويًا وموضوعيًا، وأكمل النصوص الناقصة بأسلوبك الخاص."),
    t("- تحقق من ملكية المصادر أو ترخيصها، ومن إفصاحات المنصة عن المحتوى المولّد عند انطباقها."),
    t("- جهّز ملفًا نهائيًا (مثل PDF/EPUB) بعد اكتمال النص، ثم انشر يدويًا بعد التحقق من أهلية المنصة ووسيلة السحب.")
  );
  return lines.join("\n");
};

function BookEditor(p: Props & { artifact: Workspace["artifacts"][number] }) {
  const book = p.artifact.book!;
  const [subtitle, setSubtitle] = useState(book.subtitle);
  const [chapters, setChapters] = useState<BookChapter[]>(() => book.chapters.map(chapter => ({ ...chapter })));
  const [saving, setSaving] = useState(false);
  const [syncedVersion, setSyncedVersion] = useState(book.version);
  useEffect(() => {
    if (book.version !== syncedVersion) {
      setSubtitle(book.subtitle);
      setChapters(book.chapters.map(chapter => ({ ...chapter })));
      setSyncedVersion(book.version);
    }
  }, [book.version, book.subtitle, book.chapters, syncedVersion]);
  const dirty = JSON.stringify({ subtitle, chapters }) !== JSON.stringify({ subtitle: book.subtitle, chapters: book.chapters });
  const emergency = p.data.settings.emergencyStop;
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= chapters.length) return;
    setChapters(current => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const add = () => {
    if (chapters.length >= 60) return;
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `chapter-${Date.now()}-${chapters.length}`;
    setChapters(current => [...current, { id, heading: t("الفصل {0}", [current.length + 1]), body: "" }]);
  };
  const save = async () => {
    setSaving(true);
    try {
      await p.execute({ type: "saveBook", id: p.artifact.id, subtitle, chapters });
    } catch {
      // The global execute() already shows the server error; keep local edits for retry.
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="book-editor">
      <div className="book-editor-head">
        <span className="t-badge blue">{t("مخطوط كتاب")}</span>
        <span className="t-badge">{t("{0} · الإصدار {1}", [t("{0} فصول", [chapters.length]), book.version])}</span>
        <span className="t-badge">{t("قالب داخلي")}</span>
        {dirty && <span className="book-dirty">{t("لديك تعديلات غير محفوظة")}</span>}
      </div>
      <label>
        {t("العنوان الفرعي")}
        <input className="field" value={subtitle} maxLength={300} onChange={e => setSubtitle(e.target.value)} placeholder={t("عنوان فرعي يصف وعد الكتاب…")} />
      </label>
      <div className="book-chapters">
        <div className="book-editor-head">
          <h3>{t("الفصول")}</h3>
          <button type="button" className="btn small" disabled={chapters.length >= 60} onClick={add}>
            <Plus size={14} /> {t("إضافة فصل")}
          </button>
        </div>
        {chapters.map((chapter, index) => (
          <section className="book-chapter" key={chapter.id}>
            <div className="book-chapter-top">
              <strong>{t("الفصل {0}", [index + 1])}</strong>
              <div className="book-chapter-actions">
                <button type="button" className="icon-button" aria-label={t("نقل الفصل لأعلى")} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ChevronUp size={16} />
                </button>
                <button type="button" className="icon-button" aria-label={t("نقل الفصل لأسفل")} disabled={index === chapters.length - 1} onClick={() => move(index, 1)}>
                  <ChevronDown size={16} />
                </button>
                <button type="button" className="icon-button danger-text" aria-label={t("حذف الفصل")} disabled={chapters.length <= 1} onClick={() => setChapters(current => current.filter((_, i) => i !== index))}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <label>
              {t("عنوان الفصل")}
              <input className="field" value={chapter.heading} maxLength={160} onChange={e => setChapters(current => current.map((item, i) => i === index ? { ...item, heading: e.target.value } : item))} />
            </label>
            <label>
              {t("نص الفصل")}
              <textarea className="field" value={chapter.body} maxLength={20000} rows={7} placeholder={t("اكتب نص هذا الفصل بأسلوبك الخاص…")} onChange={e => setChapters(current => current.map((item, i) => i === index ? { ...item, body: e.target.value } : item))} />
            </label>
          </section>
        ))}
      </div>
      {emergency && <div className="micro-note">{t("الإيقاف الطارئ مفعّل؛ الحفظ محظور من الخادم حتى ترفعه من الإعدادات.")}</div>}
      <div className="modal-footer book-footer">
        <button type="button" className="btn" onClick={() => downloadText(renderBookText(p.artifact.title, subtitle, book.brief, chapters, true), p.artifact.title, "md", "text/markdown;charset=utf-8")}>
          <Download size={15} /> {t("تنزيل Markdown")}
        </button>
        <button type="button" className="btn" onClick={() => downloadText(renderBookText(p.artifact.title, subtitle, book.brief, chapters), p.artifact.title, "txt", "text/plain;charset=utf-8")}>
          <Download size={15} /> {t("تنزيل نصي")}
        </button>
        <button type="button" className="btn primary" disabled={!dirty || saving || p.pending || emergency} onClick={() => void save()}>
          {saving || p.pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {t("حفظ المخطوط")}
        </button>
      </div>
    </div>
  );
}

export function Library(p: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = p.data.artifacts.find(a => a.id === selectedId) ?? null;
  const download = (content: string, title: string) => downloadText(content, title, "txt", "text/plain;charset=utf-8");
  return (
    <>
      <PageHeading
        label={t("مكتبة الإنتاج")}
        title={t("مكان واحد لكل ما تبنيه.")}
        detail={t(
          "احفظ المسودات والخطط. القوالب الداخلية ليست مخرجات ذكاء اصطناعي ولا منتجات منشورة."
        )}
        action={t("طلب مسودة")}
        onAction={() => p.onCreate("draft")}
      />
      {p.data.artifacts.length ? (
        <div className="artifact-grid">
          {p.data.artifacts.map(a => (
            <article className="panel artifact-card" key={a.id}>
              <IconBox icon={a.book ? BookOpen : FileText} tone="blue" size={47} />
              <Badge>{t(a.book ? "مخطوط كتاب" : "قالب داخلي")}</Badge>
              <h2>{tSystem(a.title)}</h2>
              <p>{tSystem(a.content).slice(0, 130)}…</p>
              {a.book && (
                <div className="book-meta">
                  <span className="t-badge blue">{t("{0} فصول", [a.book.chapters.length])}</span>
                  <span className="t-badge">{t("الإصدار {0}", [a.book.version])}</span>
                </div>
              )}
              <div>
                <button className="btn small" onClick={() => setSelectedId(a.id)}>
                  {t(a.book ? "فتح محرر المخطوط" : "قراءة المسودة")}
                  <ArrowUpLeft size={14} />
                </button>
                <button
                  className="icon-button"
                  aria-label={t("تنزيل المسودة")}
                  onClick={() => download(a.content, a.title)}
                >
                  <Download size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel library-empty">
          <Empty
            title={t("أول إنتاج لك يبدأ بقرار.")}
            detail={t(
              "اطلب مسودة لمشروعك، ثم وافق عليها من مركز الموافقات. ستظهر هنا الخطة التحريرية الداخلية بعد موافقتك."
            )}
            action={t("طلب مسودة جديدة")}
            onAction={() => p.onCreate("draft")}
            icon={BookOpen}
          />
          <div className="library-kinds">
            {[
              [FileText, "مسودات المحتوى"],
              [BookOpen, "الكتب والقصص"],
              [Shirt, "خطط التصميم"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof FileText;
              return (
                <span key={t(label as string)}>
                  <I size={18} />
                  {t(label as string)}
                </span>
              );
            })}
          </div>
        </div>
      )}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={tSystem(selected?.title || "مسودة")}
        subtitle={t(
          selected?.book
            ? "هيكل تحريري قابل للتحرير داخل Tarezo — احفظ تعديلاتك هنا، ونزّل نسخة للمراجعة الخارجية. النص يحتاج كتابة بشرية كاملة قبل النشر."
            : "قالب تحريري داخلي — قابل للتحرير خارج الموقع، ويحتاج تطويرًا ومراجعة قبل النشر."
        )}
        wide
      >
        {selected?.book ? (
          <BookEditor {...p} artifact={selected} />
        ) : selected ? (
          <>
            <pre className="artifact-content">{tSystem(selected.content)}</pre>
            <div className="modal-footer">
              <button
                className="btn primary"
                onClick={() => download(selected.content, selected.title)}
              >
                <Download size={16} />
                {t("تنزيل النص")}
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </>
  );
}
export function PageHeading({
  label,
  title,
  detail,
  action,
  onAction,
}: {
  label: string;
  title: string;
  detail: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{t(label)}</div>
        <h1>{t(title)}</h1>
        <p>{t(detail)}</p>
      </div>
      {action && (
        <button className="btn primary" onClick={onAction}>
          <Plus size={17} />
          {t(action)}
        </button>
      )}
    </div>
  );
}
