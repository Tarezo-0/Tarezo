import { t, tSystem, dateLocale } from "@/lib/i18n";
import { useEffect, useMemo, useState } from "react";
import type { Workspace, TimingPlan, TaskState } from "@shared/tarezo";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  FolderKanban,
  ListChecks,
  ShieldCheck,
  TriangleAlert,
  Workflow as WorkflowIcon,
  X,
} from "lucide-react";
import { Badge, Empty, IconBox } from "./UI";
import type { Execute } from "./types";

type Props = {
  data: Workspace;
  navigate: (path: string) => void;
  execute: Execute;
  pending: boolean;
  onApproval: (a: Workspace["approvals"][number]) => void;
  onProject: (p: Workspace["projects"][number]) => void;
};

const planStatusKey = (status: TimingPlan["status"]) =>
  status === "pending"
    ? "بانتظار قرارك"
    : status === "approved"
      ? "معتمدة"
      : "مرفوضة";

function TimingWidget({ p }: { p: Props }) {
  const plans = p.data.timingPlans ?? [];
  const pending = plans.filter(x => x.status === "pending");
  const [removed, setRemoved] = useState<Record<string, string[]>>({});
  const toggleRemove = (planId: string, entryId: string) =>
    setRemoved(prev => {
      const cur = prev[planId] ?? [];
      return {
        ...prev,
        [planId]: cur.includes(entryId)
          ? cur.filter(id => id !== entryId)
          : [...cur, entryId],
      };
    });
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={CalendarClock} tone="purple" size={35} />
          <span>
            <strong>{t("مخطط التوقيت")}</strong>
            <small>{t("حزمة الأسبوع بانتظار قرارك الواحد")}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/timing")}
        >
          {t("فتح المخطط")}
        </button>
      </div>
      {plans.length === 0 ? (
        <Empty
          title={t("لا توجد حزم توقيت بعد.")}
          detail={t(
            "جهّز حزمة أسبوع كاملة للفيديوهات ثم اعتمدها أو ارفضها مرة واحدة."
          )}
        />
      ) : (
        pending.map(plan => {
          const marks = removed[plan.id] ?? [];
          const visible = plan.entries.filter(e => !marks.includes(e.id));
          const blocked =
            p.pending || p.data.settings.emergencyStop || visible.length === 0;
          return (
            <article className="widget-plan" key={plan.id}>
              <div className="widget-plan-head">
                <strong>{tSystem(plan.title)}</strong>
                <Badge tone="amber">{t(planStatusKey(plan.status))}</Badge>
              </div>
              <small className="widget-plan-meta">
                {plan.weekStart} · {t("{0} عناصر", [plan.entries.length])}
              </small>
              <div className="widget-entries">
                {plan.entries.map(e => (
                  <div
                    className={
                      marks.includes(e.id)
                        ? "widget-entry removed"
                        : "widget-entry"
                    }
                    key={e.id}
                  >
                    <span>
                      {tSystem(e.day)} · {tSystem(e.market)}
                    </span>
                    <span dir="ltr">
                      {e.marketTime} → {e.moroccoTime}
                    </span>
                    <span>{tSystem(e.contentType)}</span>
                    <button
                      className="widget-remove"
                      title={t("إزالة من الحزمة")}
                      aria-label={t("إزالة من الحزمة")}
                      onClick={() => toggleRemove(plan.id, e.id)}
                    >
                      {marks.includes(e.id) ? (
                        <Check size={14} />
                      ) : (
                        <X size={14} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
              <div className="widget-actions">
                <button
                  className="btn primary"
                  disabled={blocked}
                  onClick={() =>
                    p.execute({
                      type: "decideTimingPlan",
                      id: plan.id,
                      decision: "approved",
                      removeEntryIds: marks,
                    })
                  }
                >
                  <Check size={15} />
                  {t("اعتماد الحزمة")}
                </button>
                <button
                  className="btn"
                  disabled={p.pending}
                  onClick={() =>
                    p.execute({
                      type: "decideTimingPlan",
                      id: plan.id,
                      decision: "rejected",
                      removeEntryIds: marks,
                    })
                  }
                >
                  <X size={15} />
                  {t("رفض الحزمة")}
                </button>
              </div>
            </article>
          );
        })
      )}
      {plans.length > 0 && pending.length === 0 && (
        <p className="compact-empty">
          {t("كل حزم التوقيت تمت مراجعتها.")}
        </p>
      )}
    </section>
  );
}

function TaskStatesWidget({ p }: { p: Props }) {
  const tasks = p.data.taskStates ?? [];
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={ListChecks} tone="green" size={35} />
          <span>
            <strong>{t("ملفات حالة المهام")}</strong>
            <small>{t("المرحلة والمتبقي والبدائل لكل مهمة")}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/agents")}
        >
          {t("صفحة الوكلاء")}
        </button>
      </div>
      {tasks.length === 0 ? (
        <Empty
          title={t("لا توجد ملفات حالة بعد.")}
          detail={t(
            "أنشئ ملف حالة لأول مهمة كي يستطيع البديل إكمالها من نفس النقطة دون إعادة المكتمل."
          )}
        />
      ) : (
        tasks.slice(0, 4).map((task: TaskState) => {
          const exhausted = task.attempts >= task.maxAttempts;
          const open = openId === task.id;
          return (
            <article className="widget-task" key={task.id}>
              <button
                className="widget-task-head"
                onClick={() => setOpenId(open ? null : task.id)}
              >
                <span>
                  <strong dir="ltr">{task.code}</strong>
                  <small>
                    {tSystem(task.title)} · {tSystem(task.stage)}
                  </small>
                </span>
                <span className="widget-task-side">
                  <Badge tone={exhausted ? "red" : "green"}>
                    {exhausted
                      ? t("نفدت المحاولات")
                      : t("{0}/{1} محاولات", [
                          task.attempts,
                          task.maxAttempts,
                        ])}
                  </Badge>
                  <ChevronDown
                    size={16}
                    className={open ? "rotated" : ""}
                  />
                </span>
              </button>
              {open && (
                <div className="widget-task-body">
                  <p>
                    <strong>{t("ما تبقى:")}</strong>{" "}
                    {task.remaining.length
                      ? task.remaining.map(x => tSystem(x)).join("، ")
                      : t("لا شيء")}
                  </p>
                  <p>
                    <strong>{t("الأخطاء السابقة:")}</strong>{" "}
                    {task.errors.length
                      ? task.errors.map(x => tSystem(x)).join("، ")
                      : t("لا شيء")}
                  </p>
                  {task.decisionNeeded && (
                    <p className="widget-decision">
                      <TriangleAlert size={14} />
                      {tSystem(task.decisionNeeded)}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })
      )}
    </section>
  );
}

function ProjectsWidget({ p }: { p: Props }) {
  const projects = p.data.projects;
  const active = projects.filter(x => x.status === "active").length;
  const paused = projects.filter(x => x.status === "paused").length;
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={FolderKanban} tone="green" size={35} />
          <span>
            <strong>{t("المشاريع")}</strong>
            <small>
              {t("{0} نشط · {1} متوقف", [active, paused])}
            </small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/projects")}
        >
          {t("عرض الكل")}
        </button>
      </div>
      {projects.length === 0 ? (
        <Empty
          title={t("لا توجد مشاريع بعد.")}
          detail={t("ابدأ بمشروع جديد من صفحة المشاريع.")}
        />
      ) : (
        projects.slice(0, 4).map(project => (
          <button
            className="widget-row"
            key={project.id}
            onClick={() => p.onProject(project)}
          >
            <span>
              <strong>{tSystem(project.title)}</strong>
              <small>{tSystem(project.description)}</small>
            </span>
            <span className="widget-progress">
              <span className="widget-bar">
                <i style={{ width: `${project.progress}%` }} />
              </span>
              <small dir="ltr">{project.progress}%</small>
            </span>
          </button>
        ))
      )}
    </section>
  );
}

function WorkflowsWidget({ p }: { p: Props }) {
  const flows = p.data.workflows;
  const enabled = flows.filter(x => x.enabled).length;
  const runs = flows.reduce((sum, x) => sum + x.runs, 0);
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={WorkflowIcon} tone="purple" size={35} />
          <span>
            <strong>{t("سير العمل")}</strong>
            <small>{t("{0} مفعّل · {1} تشغيلات مسجلة", [enabled, runs])}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/workflows")}
        >
          {t("عرض الكل")}
        </button>
      </div>
      {flows.length === 0 ? (
        <Empty
          title={t("لا توجد مسارات بعد.")}
          detail={t("أنشئ أول سير عمل من صفحة سير العمل.")}
        />
      ) : (
        flows.slice(0, 4).map(flow => (
          <button
            className="widget-row"
            key={flow.id}
            onClick={() => p.navigate(`/workflows?flow=${flow.id}`)}
          >
            <span>
              <strong>{tSystem(flow.name)}</strong>
              <small>
                {t("{0} خطوات", [flow.nodes.length])} ·{" "}
                {t("الإصدار {0}", [flow.version])}
              </small>
            </span>
            <Badge tone={flow.enabled ? "green" : "gray"}>
              {flow.enabled ? t("مفعّل") : t("متوقف")}
            </Badge>
          </button>
        ))
      )}
    </section>
  );
}

function ApprovalsWidget({ p }: { p: Props }) {
  const waiting = p.data.approvals.filter(a => a.status === "pending");
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={ShieldCheck} tone="amber" size={35} />
          <span>
            <strong>{t("بانتظار قرارك")}</strong>
            <small>{t("لا تنفيذ قبل الموافقة")}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/approvals")}
        >
          {t("مركز الموافقات")}
        </button>
      </div>
      {waiting.length === 0 ? (
        <p className="compact-empty">{t("كل القرارات تمت مراجعتها.")}</p>
      ) : (
        waiting.slice(0, 3).map((a, i) => (
          <button
            className="widget-row"
            key={a.id}
            onClick={() => p.onApproval(a)}
          >
            <span>
              <strong>{tSystem(a.title)}</strong>
              <small>
                <Clock3 size={11} />{" "}
                {a.kind === "draft"
                  ? t("قالب تحريري داخلي")
                  : t("فحص مسار داخلي")}
                <span>·</span>$0
              </small>
            </span>
            <span className="approval-index">0{i + 1}</span>
          </button>
        ))
      )}
    </section>
  );
}

function LibraryWidget({ p }: { p: Props }) {
  const artifacts = p.data.artifacts;
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={FileText} tone="blue" size={35} />
          <span>
            <strong>{t("مكتبة الإنتاج")}</strong>
            <small>{t("{0} عناصر جاهزة للمراجعة", [artifacts.length])}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/library")}
        >
          {t("فتح المكتبة")}
        </button>
      </div>
      {artifacts.length === 0 ? (
        <Empty
          title={t("المكتبة فارغة بعد.")}
          detail={t("بعد الموافقة على مسودة ستظهر هنا جاهزة للمراجعة والتنزيل.")}
        />
      ) : (
        artifacts.slice(0, 3).map(artifact => (
          <button
            className="widget-row"
            key={artifact.id}
            onClick={() => p.navigate("/library")}
          >
            <span>
              <strong>{tSystem(artifact.title)}</strong>
              <small>
                {tSystem(artifact.kind)} ·{" "}
                {new Date(artifact.createdAt).toLocaleDateString(
                  dateLocale()
                )}
              </small>
            </span>
            <Badge tone="green">{t("جاهز")}</Badge>
          </button>
        ))
      )}
    </section>
  );
}

function ActivityWidget({ p }: { p: Props }) {
  const items = p.data.activity;
  return (
    <section className="panel widget-panel">
      <div className="widget-head">
        <span className="widget-title">
          <IconBox icon={Clock3} tone="amber" size={35} />
          <span>
            <strong>{t("آخر النشاط")}</strong>
            <small>{t("سجل قراراتك وخطواتك الأخيرة")}</small>
          </span>
        </span>
        <button
          className="text-button"
          onClick={() => p.navigate("/security")}
        >
          {t("السجل")}
        </button>
      </div>
      {items.length === 0 ? (
        <p className="compact-empty">{t("لا نشاط مسجل بعد.")}</p>
      ) : (
        items.slice(0, 4).map((a, i) => (
          <div className="widget-row static" key={a.id}>
            <span className={`activity-dot ${a.type}`} />
            <span>
              <strong>{tSystem(a.title)}</strong>
              <small>{tSystem(a.detail)}</small>
            </span>
            <small className="widget-time">
              {i === 0
                ? t("آخر تحديث")
                : new Date(a.createdAt).toLocaleDateString(dateLocale())}
            </small>
          </div>
        ))
      )}
    </section>
  );
}

export function DashboardWidgets(p: Props) {
  const counts = useMemo(
    () => ({
      timing: (p.data.timingPlans ?? []).filter(x => x.status === "pending")
        .length,
      tasks: (p.data.taskStates ?? []).length,
      projects: p.data.projects.length,
      workflows: p.data.workflows.length,
      approvals: p.data.approvals.filter(a => a.status === "pending").length,
      library: p.data.artifacts.length,
      activity: p.data.activity.length,
    }),
    [p.data]
  );
  const widgets = [
    { id: "timing", label: "مخطط التوقيت", icon: CalendarClock, count: counts.timing },
    { id: "tasks", label: "ملفات حالة المهام", icon: ListChecks, count: counts.tasks },
    { id: "projects", label: "المشاريع", icon: FolderKanban, count: counts.projects },
    { id: "workflows", label: "سير العمل", icon: WorkflowIcon, count: counts.workflows },
    { id: "approvals", label: "بانتظار قرارك", icon: ShieldCheck, count: counts.approvals },
    { id: "library", label: "مكتبة الإنتاج", icon: FileText, count: counts.library },
    { id: "activity", label: "آخر النشاط", icon: Clock3, count: counts.activity },
  ] as const;
  const widgetIds = widgets.map(w => w.id) as string[];
  const storageKey = "tarezo-dashboard-widgets";
  const [visible, setVisible] = useState<string[]>(widgetIds);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setVisible(parsed.filter(x => widgetIds.includes(x)));
        }
      }
    } catch {}
    setHydrated(true);
    // Hydrate once from the browser preference; storageKey is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(visible));
    } catch {}
  }, [visible, hydrated]);
  const toggle = (id: string) =>
    setVisible(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  const shown = (id: string) => visible.includes(id);
  const pendingPlans = (p.data.timingPlans ?? []).filter(
    x => x.status === "pending"
  );
  const exhaustedTasks = (p.data.taskStates ?? []).filter(
    x => x.attempts >= x.maxAttempts
  );
  const nextStep = p.data.settings.emergencyStop
    ? null
    : counts.approvals > 0
      ? {
          text: t("راجع طلبات الموافقة المعلقة أولًا."),
          action: t("مركز الموافقات"),
          path: "/approvals",
        }
      : pendingPlans.length > 0
        ? {
            text: t("اعتمد حزمة التوقيت الأسبوعية أو ارفضها."),
            action: t("فتح المخطط"),
            path: "/timing",
          }
        : exhaustedTasks.length > 0
          ? {
              text: t("راجع مهامًا نفدت محاولاتها في ملفات الحالة."),
              action: t("صفحة الوكلاء"),
              path: "/agents",
            }
          : p.data.workflows.length > 0
            ? {
                text: t("افتح سير عمل لمراجعة خطواته."),
                action: t("عرض سير العمل"),
                path: "/workflows",
              }
            : {
                text: t("ابدأ بمشروع جديد من صفحة المشاريع."),
                action: t("عرض الكل"),
                path: "/projects",
              };
  return (
    <>
      <div className="widget-toolbar" role="group" aria-label={t("لوحات نظرة عامة")}>
        <span className="widget-toolbar-title">{t("لوحات نظرة عامة")}</span>
        {widgets.map(w => (
          <button
            key={w.id}
            className={shown(w.id) ? "widget-chip active" : "widget-chip"}
            aria-pressed={shown(w.id)}
            onClick={() => toggle(w.id)}
          >
            <w.icon size={14} />
            {t(w.label)}
            <span className="widget-chip-count">{w.count}</span>
          </button>
        ))}
      </div>
      {nextStep && (
        <div className="widget-next">
          <span>
            <strong>{t("خطوتك التالية")}</strong>
            <small>{nextStep.text}</small>
          </span>
          <button onClick={() => p.navigate(nextStep.path)}>
            {nextStep.action}
            <ArrowLeft size={15} />
          </button>
        </div>
      )}
      {p.data.settings.emergencyStop && (
        <div className="widget-emergency">
          <TriangleAlert size={17} />
          <span>
            <strong>{t("الإيقاف الطارئ مفعّل")}</strong>
            <small>{t("يمكنك المراجعة والرفض فقط حتى يرفع الإيقاف.")}</small>
          </span>
        </div>
      )}
      <div className="widgets-grid">
        {shown("timing") && <TimingWidget p={p} />}
        {shown("tasks") && <TaskStatesWidget p={p} />}
        {shown("projects") && <ProjectsWidget p={p} />}
        {shown("workflows") && <WorkflowsWidget p={p} />}
        {shown("approvals") && <ApprovalsWidget p={p} />}
        {shown("library") && <LibraryWidget p={p} />}
        {shown("activity") && <ActivityWidget p={p} />}
      </div>
      {visible.length === 0 && (
        <p className="compact-empty widget-none">
          {t("أخفَيت كل اللوحات. فعّل لوحة من الأزرار أعلاه.")}
        </p>
      )}
    </>
  );
}
