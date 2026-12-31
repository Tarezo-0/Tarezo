import { t, tSystem, setLocale, type Locale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Clapperboard,
  FolderKanban,
  Workflow,
  Bot,
  ShieldCheck,
  BookOpen,
  TrendingUp,
  PlugZap,
  Link2,
  Shield,
  Settings2,
  Bell,
  Search,
  ChevronLeft,
  ChevronDown,
  LogOut,
  CircleHelp,
  LockKeyhole,
  Moon,
  Sun,
  Menu,
  X,
  Plus,
  Check,
  CircleStop,
  Fingerprint,
  Loader2,
  ArrowLeft,
  Sparkles,
  Languages,
  Download,
  Save,
  CalendarClock,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  LOGIN_NOT_CONFIGURED_KEY,
  ensurePublicLoginConfig,
  hasOAuthPortalConfig,
  startLogin,
} from "@/const";
import { useTheme } from "@/contexts/ThemeContext";
import type { Approval, Category, Project } from "@shared/tarezo";
import { categories } from "@shared/tarezo";
import {
  Badge,
  Brand,
  Modal,
  CategorySelect,
  MicroNote,
  IconBox,
} from "@/components/tarezo/UI";
import {
  Dashboard,
  Projects,
  Workflows,
  Approvals,
  Library,
} from "@/components/tarezo/WorkViews";
import { Timing } from "@/components/tarezo/TimingViews";
import { PipCharacters, PipProduction } from "@/components/tarezo/PipViews";
import { ConnectCenter } from "@/components/tarezo/ConnectViews";
import {
  Agents,
  Integrations,
  Revenue,
  Security,
  Settings,
  Planner,
} from "@/components/tarezo/AdminViews";
import type { Command } from "@/components/tarezo/types";

const nav = [
  { path: "/", label: "نظرة عامة", icon: LayoutDashboard },
  { path: "/projects", label: "المشاريع", icon: FolderKanban },
  { path: "/workflows", label: "سير العمل", icon: Workflow },
  { path: "/agents", label: "الوكلاء", icon: Bot },
  { path: "/approvals", label: "طلبات الموافقة", icon: ShieldCheck },
  { path: "/library", label: "مكتبة الإنتاج", icon: BookOpen },
  { path: "/timing", label: "مخطط التوقيت", icon: CalendarClock },
  { path: "/pip", label: "شخصيات Pip Post", icon: Sparkles },
  { path: "/pip-production", label: "خط إنتاج Pip Post", icon: Clapperboard },
  { path: "/revenue", label: "الإيرادات والنمو", icon: TrendingUp },
  { path: "/assistant", label: "مساعد Tarezo", icon: Sparkles },
];
const lowerNav = [
  { path: "/connect", label: "مركز الربط والتفعيل", icon: Link2 },
  { path: "/integrations", label: "التكاملات", icon: PlugZap },
  { path: "/security", label: "الأمان والمراقبة", icon: Shield },
  { path: "/settings", label: "الإعدادات", icon: Settings2 },
];
export default function Home() {
  const [location, navigate] = useLocation();
  const search = useSearch();
  const auth = useAuth();
  const { theme, toggleTheme } = useTheme();
  const utils = trpc.useUtils();
  const status = trpc.security.status.useQuery(undefined, {
    enabled: !!auth.user,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const canLoad =
    !!auth.user &&
    !!status.data &&
    (!status.data.enabled || status.data.verified);
  const workspace = trpc.tarezo.workspace.useQuery(undefined, {
    enabled: canLoad,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const mutation = trpc.tarezo.command.useMutation();
  const beginEnrollment = trpc.security.beginEnrollment.useMutation();
  const enableFactor = trpc.security.enable.useMutation();
  const verifyFactor = trpc.security.verify.useMutation();
  const disableFactor = trpc.security.disable.useMutation();
  const [mobile, setMobile] = useState(false);
  const [startingLogin, setStartingLogin] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [creation, setCreation] = useState<
    "project" | "workflow" | "draft" | null
  >(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("content");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [draftKind, setDraftKind] = useState("مسودة محتوى");
  const [approvalId, setApprovalId] = useState<string | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [factorOpen, setFactorOpen] = useState(false);
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<Locale>(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("tarezo-language");
    } catch {}
    const initial: Locale = saved === "en" ? "en" : "ar";
    setLocale(initial);
    return initial;
  });
  const changeLanguage = () => {
    const next: Locale = language === "ar" ? "en" : "ar";
    setLocale(next);
    setLanguage(next);
  };
  const languageSwitch = (
    <button
      className="language-btn"
      onClick={changeLanguage}
      aria-label={t("تبديل اللغة")}
    >
      <Languages size={15} />
      {language === "ar" ? "EN" : "العربية"}
    </button>
  );
  const data = workspace.data;
  const pending = mutation.isPending;
  const page = t(
    [...nav, ...lowerNav].find(n => n.path === location)?.label || "نظرة عامة"
  );
  const approval = data?.approvals.find(a => a.id === approvalId);
  const waiting =
    data?.approvals.filter(a => a.status === "pending").length || 0;
  useEffect(() => {
    document.title = `${page} — Tarezo`;
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location, page]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(o => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("tarezo-language", language);
    } catch {}
  }, [language]);
  const pipMutation = trpc.pip.command.useMutation();
  const execute = async (command: Command) => {
    try {
      const isPip = command.type.startsWith("pip");
      const next = isPip ? await pipMutation.mutateAsync(command as never) : await mutation.mutateAsync(command as never);
      utils.tarezo.workspace.setData(undefined, next);
      if (command.type === "requestRun" || command.type === "createDraft")
        toast.success(t("حُفظ الطلب في مركز الموافقات. لم يُنفّذ بعد."));
      else if (command.type === "decideApproval")
        toast.success(
          command.decision === "approved"
            ? t("سُجلت الموافقة واكتمل الإجراء الداخلي فقط.")
            : t("سُجل قرار عدم الموافقة.")
        );
      else toast.success(t("حُفظ التغيير بنجاح."));
    } catch (error) {
      toast.error(
        error instanceof Error ? tSystem(error.message) : t("تعذر تنفيذ الطلب.")
      );
      throw error;
    }
  };
  // Views fire-and-forget commands; failures are already surfaced by toast.
  const viewExecute = async (command: Command) => {
    try {
      await execute(command);
    } catch {}
  };
  const create = (kind: "project" | "workflow" | "draft") => {
    setTitle("");
    setDescription("");
    setCategory("content");
    setProjectId(data?.projects[0]?.id || "");
    setDraftKind("مسودة محتوى");
    setCreation(kind);
  };
  const submitCreate = async () => {
    try {
      if (creation === "project")
        await execute({
          type: "createProject",
          title: title.trim(),
          category,
          description: description.trim(),
        });
      else if (creation === "workflow")
        await execute({ type: "createWorkflow", name: title.trim(), category });
      else if (creation === "draft")
        await execute({
          type: "createDraft",
          projectId,
          kind: draftKind,
          brief: description.trim(),
        });
      setCreation(null);
    } catch {}
  };
  const factorAction = async (
    action: "begin" | "enable" | "verify" | "disable"
  ) => {
    try {
      if (action === "begin") {
        const result = await beginEnrollment.mutateAsync();
        setSecret(result.secret);
        setCode("");
        return;
      }
      if (action === "enable") await enableFactor.mutateAsync({ code });
      if (action === "verify") await verifyFactor.mutateAsync({ code });
      if (action === "disable") await disableFactor.mutateAsync({ code });
      setCode("");
      setSecret("");
      setFactorOpen(false);
      await utils.security.status.invalidate();
      await utils.tarezo.workspace.invalidate();
      toast.success(
        action === "disable"
          ? t("أُوقف التحقق بخطوتين.")
          : t("اكتمل التحقق بنجاح.")
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? tSystem(error.message) : t("تعذر التحقق.")
      );
    }
  };
  const factorPending =
    beginEnrollment.isPending ||
    enableFactor.isPending ||
    verifyFactor.isPending ||
    disableFactor.isPending;
  const openFactor = () => {
    setSecret("");
    setCode("");
    setFactorOpen(true);
  };
  const exportData = () => {
    if (!data) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8",
      })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `tarezo-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("نُزّلت نسخة بياناتك. احفظها في مكان خاص وآمن."));
  };
  if (auth.loading)
    return (
      <div className="loading-screen">
        <Brand />
        {languageSwitch}
        <Loader2 className="animate-spin" size={21} />
        <p>{t("جارٍ التحقق من مساحة عملك…")}</p>
      </div>
    );
  if (!auth.user)
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <Brand />
          {languageSwitch}
          <LockKeyhole size={30} />
          <h1>{t("مساحة خاصة. لك وحدك.")}</h1>
          <p>
            {t(
              "سجّل دخولك بحساب مالك المشروع للوصول إلى مشاريعك ووكلائك وقراراتك."
            )}
          </p>
          <button
            className="btn primary full"
            disabled={startingLogin}
            onClick={async () => {
              if (startingLogin) return;
              try {
                if (hasOAuthPortalConfig()) {
                  startLogin();
                  return;
                }
                setStartingLogin(true);
                await ensurePublicLoginConfig();
                startLogin();
              } catch (error) {
                const notConfigured = t(LOGIN_NOT_CONFIGURED_KEY);
                const message =
                  error instanceof Error && error.message === notConfigured
                    ? notConfigured
                    : t("تعذر بدء تسجيل الدخول. أعد تحميل المعاينة.");
                toast.error(message);
              } finally {
                setStartingLogin(false);
              }
            }}
          >
            {startingLogin ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                {t("دخول المالك")}
                <ArrowLeft size={16} />
              </>
            )}
          </button>
          <small>{t("لا تسجيل عام · لا تنفيذ قبل الموافقة")}</small>
        </div>
      </div>
    );
  if (status.isLoading || (canLoad && workspace.isLoading))
    return (
      <div className="loading-screen">
        <Brand />
        {languageSwitch}
        <Loader2 className="animate-spin" size={21} />
        <p>{t("جارٍ تحميل لوحة القيادة…")}</p>
      </div>
    );
  if (status.data?.enabled && !status.data.verified)
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <Brand />
          {languageSwitch}
          <Fingerprint size={33} />
          <h1>{t("خطوة أخيرة لحماية مساحتك.")}</h1>
          <p>
            {t(
              "أدخل الرمز الحالي من تطبيق المصادقة. لا يُحمّل أي مشروع قبل التحقق."
            )}
          </p>
          <form
            onSubmit={e => {
              e.preventDefault();
              factorAction("verify");
            }}
          >
            <input
              className="field"
              aria-label={t("رمز التحقق بخطوتين")}
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
            />
            <button
              className="btn primary full"
              style={{ marginTop: 17 }}
              disabled={factorPending || code.length !== 6}
            >
              {t("تحقق وادخل")}
              <ShieldCheck size={16} />
            </button>
          </form>
          <button
            className="text-button"
            style={{ marginTop: 22 }}
            onClick={() => auth.logout()}
          >
            {t("تسجيل الخروج")}
          </button>
          <small>
            {t(
              "استعادة الوصول عند فقدان الهاتف تحتاج إجراء مالك آمن؛ لا يوجد تجاوز للرمز داخل الموقع."
            )}
          </small>
        </div>
      </div>
    );
  if (status.error || workspace.error || !data)
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <Brand />
          {languageSwitch}
          <Shield size={33} />
          <h1>{t("لا يمكن فتح مساحة العمل.")}</h1>
          <p>
            {tSystem(
              status.error?.message ||
                workspace.error?.message ||
                "تعذر تحميل البيانات. جرّب التحديث."
            )}
          </p>
          <button
            className="btn primary full"
            onClick={() => {
              status.refetch();
              workspace.refetch();
            }}
          >
            {t("إعادة المحاولة")}
          </button>
          <button
            className="text-button"
            style={{ marginTop: 20 }}
            onClick={() => auth.logout()}
          >
            {t("تسجيل الخروج")}
          </button>
        </div>
      </div>
    );
  const props = {
    data,
    navigate,
    execute: viewExecute,
    pending,
    onCreate: create,
    onApproval: (a: Approval) => setApprovalId(a.id),
    onProject: setProject,
  };
  const selectedFlow = new URLSearchParams(search).get("flow") || undefined;
  const results = [
    ...data.projects.map(p => ({
      id: p.id,
      label: p.title,
      type: "مشروع",
      path: "/projects",
    })),
    ...data.workflows.map(f => ({
      id: f.id,
      label: f.name,
      type: "سير عمل",
      path: `/workflows?flow=${f.id}`,
    })),
    ...nav.map(n => ({
      id: n.path,
      label: n.label,
      type: "صفحة",
      path: n.path,
    })),
    ...(data.timingPlans ?? []).map(plan => ({
      id: plan.id,
      label: plan.title,
      type: "جدول أسبوعي",
      path: "/timing",
    })),
    ...(data.taskStates ?? []).map(task => ({
      id: task.id,
      label: task.code,
      type: "ملف حالة",
      path: "/agents",
    })),
  ]
    .filter(
      r =>
        !searchText ||
        `${r.label} ${t(r.label)}`
          .toLowerCase()
          .includes(searchText.toLowerCase())
    )
    .slice(0, 12);
  return (
    <div className="app-shell" dir={language === "ar" ? "rtl" : "ltr"}>
      <div
        className={`mobile-overlay ${mobile ? "show" : ""}`}
        onClick={() => setMobile(false)}
      />
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <Brand />
        <div className="workspace-picker">
          <span className="workspace-avatar">TZ</span>
          <div>
            <strong>{t("مساحة العمل الخاصة")}</strong>
            <small>{t("المالك فقط")}</small>
          </div>
          <ChevronDown size={13} />
        </div>
        <div className="nav-label">{t("مركز القيادة")}</div>
        <nav className="sidebar-nav">
          {nav.map(n => (
            <Link
              className={`nav-link ${location === n.path ? "active" : ""}`}
              href={n.path}
              key={n.path}
            >
              <n.icon size={18} strokeWidth={1.7} />
              <span>{t(n.label)}</span>
              {n.path === "/approvals" && waiting > 0 && (
                <span className="nav-count">{waiting}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-label">{t("مساحة العمل")}</div>
        <nav className="sidebar-nav">
          {lowerNav.map(n => (
            <Link
              className={`nav-link ${location === n.path ? "active" : ""}`}
              href={n.path}
              key={n.path}
            >
              <n.icon size={18} strokeWidth={1.7} />
              <span>{t(n.label)}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-policy">
            <div>
              <ShieldCheck size={16} />
              {data.settings.emergencyStop
                ? t("الإيقاف الطارئ مفعّل")
                : t("أنت صاحب القرار")}
            </div>
            <p>{t("كل إجراء تنفيذي يمر بموافقتك. لا نشر أو إنفاق تلقائي.")}</p>
          </div>
          <div className="sidebar-profile">
            <span className="owner-avatar">
              {auth.user.name?.slice(0, 1) || "T"}
            </span>
            <div>
              <strong>{auth.user.name || t("مالك Tarezo")}</strong>
              <small>{t("مساحة شخصية خاصة")}</small>
            </div>
            <button
              className="icon-button"
              aria-label={t("تسجيل الخروج")}
              onClick={() => auth.logout()}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <header className="topbar">
        <div className="breadcrumbs">
          <button
            className="icon-button mobile-menu"
            aria-label={t("فتح القائمة")}
            onClick={() => setMobile(true)}
          >
            <Menu size={20} />
          </button>
          <span>Tarezo</span>
          <ChevronLeft size={13} />
          <strong>{page}</strong>
        </div>
        <div className="topbar-actions">
          <button className="global-search" onClick={() => setSearchOpen(true)}>
            <Search size={17} />
            <span>{t("ابحث في مساحتك")}</span>
            <kbd dir="ltr">⌘ K</kbd>
          </button>
          <span className="header-divider" />
          <button
            className="language-btn"
            onClick={changeLanguage}
            aria-label={t("تبديل اللغة")}
          >
            <Languages size={15} />
            {language === "ar" ? "EN" : t("عربي")}
          </button>
          <button
            className="icon-button"
            aria-label={t("تبديل ألوان الواجهة")}
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            className="icon-button notification-button"
            aria-label={t("طلبات الموافقة")}
            onClick={() => navigate("/approvals")}
          >
            <Bell size={18} />
          </button>
        </div>
      </header>
      <main className="main-content">
        {data.settings.emergencyStop && (
          <div className="emergency-banner">
            <CircleStop size={18} />
            <strong>{t("الإيقاف الطارئ مفعّل.")}</strong>
            <span>{t("التشغيل والموافقات التنفيذية محظورة من الخادم.")}</span>
            <button
              className="btn small danger"
              disabled={pending}
              onClick={() =>
                viewExecute({ type: "setEmergency", enabled: false })
              }
            >
              {t("رفع الإيقاف")}
            </button>
          </div>
        )}
        {location === "/" && <Dashboard {...props} />}
        {location === "/projects" && <Projects {...props} />}
        {location === "/workflows" && (
          <Workflows {...props} selectedId={selectedFlow} />
        )}
        {location === "/approvals" && <Approvals {...props} />}
        {location === "/library" && <Library {...props} />}
        {location === "/timing" && <Timing {...props} />}
        {location === "/pip" && <PipCharacters {...props} />}
        {location === "/pip-production" && <PipProduction {...props} />}
        {location === "/agents" && <Agents {...props} />}
        {location === "/connect" && <ConnectCenter {...props} />}
        {location === "/integrations" && <Integrations {...props} />}
        {location === "/revenue" && <Revenue {...props} />}
        {location === "/security" && (
          <Security
            {...props}
            twoFactorEnabled={!!status.data?.enabled}
            onTwoFactor={openFactor}
            onExport={exportData}
          />
        )}
        {location === "/settings" && (
          <Settings
            {...props}
            twoFactorEnabled={!!status.data?.enabled}
            onTwoFactor={openFactor}
            onExport={exportData}
          />
        )}
        {location === "/assistant" && <Planner {...props} />}
      </main>
      <Modal
        open={!!creation}
        onClose={() => setCreation(null)}
        title={
          creation === "project"
            ? t("فكرتك الجديدة")
            : creation === "workflow"
              ? t("أنشئ سير عمل")
              : t("اطلب مسودة لمشروعك")
        }
        subtitle={
          creation === "draft"
            ? t(
                "سيُحفظ طلب للمراجعة أولًا. لا يُنشأ القالب الداخلي حتى توافق عليه."
              )
            : t("ابدأ بالتخطيط. لا تفعيل لوكيل أو نشر خارجي عند الإنشاء.")
        }
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            submitCreate();
          }}
        >
          <div className="form-stack">
            {creation !== "draft" ? (
              <>
                <label>
                  {creation === "project"
                    ? t("اسم المشروع")
                    : t("اسم سير العمل")}
                  <input
                    autoFocus
                    className="field"
                    value={title}
                    maxLength={120}
                    required
                    onChange={e => setTitle(e.target.value)}
                    placeholder={t("اسم واضح لفكرتك…")}
                  />
                </label>
                <label>
                  {t("المجال")}
                  <CategorySelect value={category} onChange={setCategory} />
                </label>
                {creation === "project" && (
                  <label>
                    {t("موجز المشروع")}
                    <textarea
                      className="field"
                      maxLength={2000}
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder={t("الفكرة، الجمهور، والهدف…")}
                    />
                  </label>
                )}
              </>
            ) : (
              <>
                <label>
                  {t("المشروع")}
                  <select
                    className="field"
                    value={projectId}
                    required
                    onChange={e => setProjectId(e.target.value)}
                  >
                    {data.projects.map(p => (
                      <option key={p.id} value={p.id}>
                        {t(p.title)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("نوع المسودة")}
                  <select
                    className="field"
                    value={draftKind}
                    onChange={e => setDraftKind(e.target.value)}
                  >
                    {[
                      "مسودة محتوى",
                      "خطة كتاب",
                      "قصة أطفال",
                      "تصميم ملابس",
                    ].map(k => (
                      <option key={k} value={k}>
                        {t(k)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("موجزك")}
                  <textarea
                    autoFocus
                    className="field"
                    required
                    maxLength={4000}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder={t("ما الفكرة التي تريد تنظيمها؟")}
                  />
                </label>
                <MicroNote>
                  {t(
                    "المخرج قالب تحريري ثابت للمراجعة، وليس محتوى مولدًا بالذكاء الاصطناعي. التكلفة الخارجية: صفر."
                  )}
                </MicroNote>
              </>
            )}
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn"
              onClick={() => setCreation(null)}
            >
              {t("إلغاء")}
            </button>
            <button
              type="submit"
              className="btn primary"
              disabled={
                pending ||
                (creation === "draft"
                  ? !description.trim() || !projectId
                  : !title.trim())
              }
            >
              {pending ? (
                <Loader2 className="animate-spin" size={15} />
              ) : (
                <Plus size={15} />
              )}{" "}
              {creation === "draft" ? t("إرسال للمراجعة") : t("إنشاء")}
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        open={!!approval}
        onClose={() => setApprovalId(null)}
        title={t("القرار في يدك")}
        subtitle={t(
          "راجع هذا الطلب بالتفصيل. هذه النسخة تنفّذ إجراءات داخلية محدودة فقط."
        )}
      >
        <div className="approval-details">
          <Badge tone={approval?.status === "pending" ? "amber" : "green"}>
            {approval?.status === "pending"
              ? t("بانتظار قرارك")
              : approval?.status === "approved"
                ? t("موافق عليه")
                : approval?.status === "rejected"
                  ? t("غير موافق")
                  : t("إصدار قديم")}
          </Badge>
          <h3 style={{ marginTop: 18 }}>{tSystem(approval?.title || "")}</h3>
          <p>{tSystem(approval?.description || "")}</p>
          <dl>
            <div>
              <dt>{t("ماذا سيحدث؟")}</dt>
              <dd>
                {approval?.kind === "run"
                  ? t("فحص بنية المسار فقط")
                  : t("إنشاء قالب تحريري داخلي")}
              </dd>
            </div>
            <div>
              <dt>{t("التكلفة الخارجية")}</dt>
              <dd dir="ltr">${approval?.cost.toFixed(2)}</dd>
            </div>
            <div>
              <dt>{t("النشر والإنفاق")}</dt>
              <dd>{t("غير متصلين")}</dd>
            </div>
            {approval?.workflowVersion && (
              <div>
                <dt>{t("إصدار المسار")}</dt>
                <dd>{approval.workflowVersion}</dd>
              </div>
            )}
          </dl>
          {approval?.brief && (
            <MicroNote>
              {approval.sample ? t(approval.brief) : approval.brief}
            </MicroNote>
          )}
          <MicroNote>
            {t(
              "البديل هو الرفض أو تعديل الفكرة أولًا. القوالب تحتاج كتابة وتدقيقًا بشريًا قبل بيعها، ولا يوجد ربح مضمون."
            )}
          </MicroNote>
          {approval?.status === "pending" ? (
            <div className="decision-buttons">
              <button
                className="btn primary"
                disabled={pending || data.settings.emergencyStop}
                onClick={async () => {
                  try {
                    await execute({
                      type: "decideApproval",
                      id: approval.id,
                      decision: "approved",
                    });
                    setApprovalId(null);
                  } catch {}
                }}
              >
                <Check size={18} />
                {t("موافق")}
              </button>
              <button
                className="btn danger"
                disabled={pending}
                onClick={async () => {
                  try {
                    await execute({
                      type: "decideApproval",
                      id: approval.id,
                      decision: "rejected",
                    });
                    setApprovalId(null);
                  } catch {}
                }}
              >
                <X size={18} />
                {t("غير موافق")}
              </button>
            </div>
          ) : (
            <div className="modal-footer">
              <button className="btn" onClick={() => setApprovalId(null)}>
                {t("إغلاق")}
              </button>
              {approval?.kind === "draft" && approval.status === "approved" && (
                <button
                  className="btn primary"
                  onClick={() => {
                    setApprovalId(null);
                    navigate("/library");
                  }}
                >
                  {t("عرض المكتبة")}
                  <ArrowLeft size={15} />
                </button>
              )}
            </div>
          )}
        </div>
      </Modal>
      <Modal
        open={!!project}
        onClose={() => setProject(null)}
        title={project ? t(project.title) : t("المشروع")}
        subtitle={t("مشروع في مرحلة التخطيط. لم يبدأ إنتاج أو نشر خارجي.")}
      >
        <div className="form-stack">
          <Badge>{project ? t(categories[project.category]) : ""}</Badge>
          <p style={{ fontSize: 14, lineHeight: 1.9 }}>
            {project ? t(project.description) : ""}
          </p>
          <MicroNote>
            {project?.sample
              ? t("هذا مشروع توضيحي يمكنك استخدام فكرته كنقطة بداية.")
              : t("يمكنك طلب قالب مسودة لهذا المشروع ثم مراجعته قبل الإنتاج.")}
          </MicroNote>
        </div>
        <div className="modal-footer">
          <button
            className="btn"
            onClick={() => {
              setProject(null);
              navigate("/workflows");
            }}
          >
            {t("سير العمل")}
            <Workflow size={15} />
          </button>
          <button
            className="btn primary"
            onClick={() => {
              const id = project?.id;
              setProject(null);
              create("draft");
              if (id) setProjectId(id);
            }}
          >
            {t("طلب مسودة")}
            <Plus size={15} />
          </button>
        </div>
      </Modal>
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={t("ابحث في مساحتك")}
        subtitle={t("المشاريع وسير العمل وصفحات لوحة التحكم.")}
      >
        <div className="search-field">
          <Search size={18} />
          <input
            autoFocus
            aria-label={t("كلمة البحث")}
            style={{ width: "100%" }}
            placeholder={t("اسم المشروع أو المسار…")}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
          />
        </div>
        <div className="search-results">
          {results.map(r => (
            <button
              className="search-result"
              key={`${r.type}-${r.id}`}
              onClick={() => {
                setSearchOpen(false);
                navigate(r.path);
              }}
            >
              <span>{t(r.label)}</span>
              <small>{t(r.type)}</small>
            </button>
          ))}
          {results.length === 0 && (
            <p
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "var(--muted-foreground)",
                padding: 20,
              }}
            >
              {t("لا نتائج مطابقة.")}
            </p>
          )}
        </div>
      </Modal>
      <Modal
        open={factorOpen}
        onClose={() => {
          setFactorOpen(false);
          setSecret("");
          setCode("");
        }}
        title={t("التحقق بخطوتين")}
        subtitle={t(
          "استخدم تطبيق مصادقة يدعم رموز TOTP. الإعداد لا يتفعل إلا بعد إدخال رمز صحيح."
        )}
      >
        {status.data?.enabled ? (
          <>
            <MicroNote>
              {t(
                "التحقق مفعّل حاليًا. لإيقافه، أدخل الرمز الصحيح من التطبيق. يؤدي الإيقاف إلى إزالة طبقة المصادقة الثانية."
              )}
            </MicroNote>
            <label style={{ marginTop: 18 }}>
              {t("رمز المصادقة")}
              <input
                className="field"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
              />
            </label>
            <div className="modal-footer">
              <button
                className="btn danger"
                disabled={factorPending || code.length !== 6}
                onClick={() => factorAction("disable")}
              >
                {t("إيقاف التحقق بخطوتين")}
              </button>
            </div>
          </>
        ) : !secret ? (
          <>
            <MicroNote>
              {t(
                "احتفظ بحساب المصادقة في مكان آمن. لا رموز استرداد أو تجاوز داخل الموقع في هذه النسخة. فقدان التطبيق يحتاج استعادة آمنة من جهة المالك."
              )}
            </MicroNote>
            <div className="modal-footer">
              <button
                className="btn primary"
                disabled={factorPending}
                onClick={() => factorAction("begin")}
              >
                {factorPending ? (
                  <Loader2 className="animate-spin" size={15} />
                ) : (
                  <Fingerprint size={16} />
                )}
                {t("بدء الإعداد")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, lineHeight: 1.9 }}>
              {t(
                "أضف حسابًا جديدًا في تطبيق المصادقة، واختر الإدخال اليدوي. اسم الحساب Tarezo، والنوع «مبني على الوقت»."
              )}
            </p>
            <div className="secret-entry">{secret}</div>
            <MicroNote>
              {t(
                "هذا مفتاح إعداد سري. لا تشاركه ولا ترسله إلى أي خدمة خارجية."
              )}
            </MicroNote>
            <label style={{ marginTop: 18 }}>
              {t("الرمز الحالي")}
              <input
                className="field"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
              />
            </label>
            <div className="modal-footer">
              <button
                className="btn primary"
                disabled={factorPending || code.length !== 6}
                onClick={() => factorAction("enable")}
              >
                <ShieldCheck size={16} />
                {t("تأكيد وتفعيل")}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
