import { t, tSystem, dateLocale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { Workspace, type TaskState } from "@shared/tarezo";
import {
  Bot,
  BookOpen,
  Clapperboard,
  Shirt,
  Baby,
  ShieldCheck,
  KeyRound,
  LockKeyhole,
  Fingerprint,
  Shield,
  Database,
  CircleHelp,
  ExternalLink,
  PlugZap,
  MessageCircle,
  Workflow,
  Download,
  CircleStop,
  Save,
  ArrowUpLeft,
  TrendingUp,
  Lock,
  Sparkles,
  Send,
  Check,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
  Plus,
} from "lucide-react";
import { Badge, IconBox, Empty, Modal, MicroNote, SectionHead } from "./UI";
import { PageHeading } from "./WorkViews";
import type { Execute } from "./types";
import { AI_PROVIDER_IDS, AI_PROVIDER_LABELS, DEFAULT_AI_ROUTING, type AiProviderId, type AiRouting } from "@shared/ai-routing";

type Props = {
  data: Workspace;
  navigate: (path: string) => void;
  execute: Execute;
  pending: boolean;
};
const linesToList = (value: string) =>
  value.split("\n").map(line => line.trim()).filter(Boolean);
const listToLines = (value: string[]) => value.join("\n");
const blankTaskForm = () => ({
  id: undefined as string | undefined,
  code: "",
  title: "",
  market: "",
  language: "",
  platform: "",
  stage: "",
  primaryAgent: "Claude",
  backupOne: "",
  backupTwo: "",
  attempts: 0,
  maxAttempts: 3,
  completed: "",
  outputs: "",
  remaining: "",
  errors: "",
  decisionNeeded: "",
});
function TaskStateEditor({
  task,
  p,
  onClose,
}: {
  task: TaskState | null;
  p: Props;
  onClose: () => void;
}) {
  const [form, setForm] = useState(() =>
    task
      ? {
          id: task.id,
          code: task.code,
          title: task.title,
          market: task.market,
          language: task.language,
          platform: task.platform,
          stage: task.stage,
          primaryAgent: task.primaryAgent,
          backupOne: task.backupOne,
          backupTwo: task.backupTwo,
          attempts: task.attempts,
          maxAttempts: task.maxAttempts,
          completed: listToLines(task.completed),
          outputs: listToLines(task.outputs),
          remaining: listToLines(task.remaining),
          errors: listToLines(task.errors),
          decisionNeeded: task.decisionNeeded ?? "",
        }
      : blankTaskForm()
  );
  const set = (key: keyof typeof form, value: string | number | undefined) =>
    setForm(current => ({ ...current, [key]: value }));
  const valid =
    form.code.trim().length > 0 &&
    form.title.trim().length > 0 &&
    form.stage.trim().length > 0 &&
    form.primaryAgent.trim().length > 0 &&
    Number.isFinite(form.attempts) &&
    Number.isFinite(form.maxAttempts) &&
    form.attempts >= 0 &&
    form.maxAttempts >= 1 &&
    form.attempts <= form.maxAttempts;
  const submit = async () => {
    if (!valid) return;
    await p.execute({
      type: "saveTaskState",
      ...(form.id ? { id: form.id } : {}),
      code: form.code.trim(),
      title: form.title.trim(),
      market: form.market.trim(),
      language: form.language.trim(),
      platform: form.platform.trim(),
      stage: form.stage.trim(),
      primaryAgent: form.primaryAgent.trim(),
      backupOne: form.backupOne.trim(),
      backupTwo: form.backupTwo.trim(),
      attempts: form.attempts,
      maxAttempts: form.maxAttempts,
      completed: linesToList(form.completed),
      outputs: linesToList(form.outputs),
      remaining: linesToList(form.remaining),
      errors: linesToList(form.errors),
      ...(form.decisionNeeded.trim() ? { decisionNeeded: form.decisionNeeded.trim() } : {}),
    });
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t(task ? "تحديث ملف حالة" : "ملف حالة جديد")}
      subtitle={t(
        "ملف واحد لكل مهمة: يكمل البديل من نفس النقطة دون إعادة ما اكتمل. الحفظ هنا توثيق داخلي فقط ولا يتصل بأي وكيل خارجي."
      )}
      wide
    >
      <div className="form-stack">
        <div className="timing-entry-grid">
          <label>
            {t("رقم المهمة")}
            <input className="field" dir="ltr" value={form.code} maxLength={40} disabled={Boolean(task)} onChange={e => set("code", e.target.value)} placeholder="TZ-001" />
          </label>
          <label>
            {t("عنوان المهمة")}
            <input className="field" value={form.title} maxLength={160} onChange={e => set("title", e.target.value)} />
          </label>
          <label>
            {t("السوق")}
            <input className="field" value={form.market} maxLength={80} onChange={e => set("market", e.target.value)} placeholder={t("مثال: أمريكا")} />
          </label>
          <label>
            {t("اللغة")}
            <input className="field" value={form.language} maxLength={80} onChange={e => set("language", e.target.value)} placeholder={t("مثال: الإنجليزية")} />
          </label>
          <label>
            {t("المنصة")}
            <input className="field" value={form.platform} maxLength={80} onChange={e => set("platform", e.target.value)} placeholder="KDP" />
          </label>
          <label>
            {t("المرحلة الحالية")}
            <input className="field" value={form.stage} maxLength={120} onChange={e => set("stage", e.target.value)} placeholder={t("مثال: كتابة المخطوط")} />
          </label>
          <label>
            {t("الوكيل الأساسي")}
            <select className="field" value={form.primaryAgent} onChange={e => set("primaryAgent", e.target.value)}>
              {["Claude", "DeepSeek", "Manus"].map(agent => (
                <option key={agent} value={agent}>{agent}</option>
              ))}
            </select>
          </label>
          <label>
            {t("البديل الأول")}
            <input className="field" value={form.backupOne} maxLength={80} onChange={e => set("backupOne", e.target.value)} />
          </label>
          <label>
            {t("البديل الثاني")}
            <input className="field" value={form.backupTwo} maxLength={80} onChange={e => set("backupTwo", e.target.value)} />
          </label>
          <label>
            {t("المحاولات المستعملة")}
            <input className="field" dir="ltr" type="number" min="0" max="100" value={form.attempts} onChange={e => set("attempts", Number(e.target.value))} />
          </label>
          <label>
            {t("الحد الأقصى للمحاولات")}
            <input className="field" dir="ltr" type="number" min="1" max="100" value={form.maxAttempts} onChange={e => set("maxAttempts", Number(e.target.value))} />
          </label>
        </div>
        <label>
          {t("ما اكتمل — كل بند في سطر")}
          <textarea className="field" rows={3} value={form.completed} onChange={e => set("completed", e.target.value)} />
        </label>
        <label>
          {t("الملفات الناتجة — كل ملف في سطر")}
          <textarea className="field" rows={3} value={form.outputs} onChange={e => set("outputs", e.target.value)} />
        </label>
        <label>
          {t("ما تبقى — كل بند في سطر")}
          <textarea className="field" rows={3} value={form.remaining} onChange={e => set("remaining", e.target.value)} />
        </label>
        <label>
          {t("أخطاء سابقة — كل خطأ في سطر")}
          <textarea className="field" rows={2} value={form.errors} onChange={e => set("errors", e.target.value)} />
        </label>
        <label>
          {t("قرار مطلوب من المالك (اختياري)")}
          <textarea className="field" rows={2} maxLength={1000} value={form.decisionNeeded} onChange={e => set("decisionNeeded", e.target.value)} />
        </label>
        <MicroNote>
          {t("عند نفاد المحاولات يتوقف العمل ويُرسل تقرير للمالك بدل استهلاك لا نهائي. أخطاء الزملاء تُبلَّغ للمالك ولا تُصلح ذاتيًا.")}
        </MicroNote>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>{t("إلغاء")}</button>
        <button className="btn primary" disabled={!valid || p.pending} onClick={() => void submit()}>
          <Save size={15} /> {t("حفظ ملف الحالة")}
        </button>
      </div>
    </Modal>
  );
}
function TaskStatesPanel(p: Props) {
  const tasks = p.data.taskStates ?? [];
  const [editing, setEditing] = useState<TaskState | "new" | null>(null);
  return (
    <>
      <div className="section-spacer">
        <SectionHead
          title={t("ملفات الحالة والتسليم بين الوكلاء")}
          subtitle={t("ملف واحد لكل مهمة يوضح المرحلة والمكتمل والمتبقي والأخطاء والبدائل وحد المحاولات")}
        />
      </div>
      <div className="approval-notice">
        <ClipboardList size={23} />
        <div>
          <strong>{t("مهمة واحدة لوكيل واحد. البديل يكمل من نقطة التوقف.")}</strong>
          <p>
            {t(
              "Claude للتخطيط والنصوص والمراجعة، DeepSeek للكود والحسابات، Manus للتنفيذ والتصفح وبناء الملفات والموقع. النص المبدوء بـ [من Claude] أو [من DeepSeek] أو [من Manus] عمل جاهز لا يُعاد."
            )}
          </p>
        </div>
        <button className="btn small" onClick={() => setEditing("new")}>
          <Plus size={15} /> {t("ملف حالة جديد")}
        </button>
      </div>
      {tasks.length ? (
        <div className="task-state-grid">
          {tasks.map(task => (
            <article className="panel task-state-card" key={task.id}>
              <div className="timing-plan-head">
                <div>
                  <h2>
                    <span dir="ltr">{task.code}</span> — {tSystem(task.title)}
                  </h2>
                  <small>
                    {tSystem(task.stage)} · {tSystem(task.market || "—")} · {tSystem(task.language || "—")} · {tSystem(task.platform || "—")}
                  </small>
                </div>
                <Badge tone={task.attempts >= task.maxAttempts ? "amber" : "blue"}>
                  {t("{0}/{1} محاولات", [task.attempts, task.maxAttempts])}
                </Badge>
              </div>
              <dl className="task-state-meta">
                <div><dt>{t("الأساسي")}</dt><dd>{task.primaryAgent}</dd></div>
                <div><dt>{t("البديل الأول")}</dt><dd>{task.backupOne || "—"}</dd></div>
                <div><dt>{t("البديل الثاني")}</dt><dd>{task.backupTwo || "—"}</dd></div>
                <div><dt>{t("آخر تحديث")}</dt><dd>{new Date(task.updatedAt).toLocaleDateString(dateLocale())}</dd></div>
              </dl>
              {([
                ["ما اكتمل", task.completed],
                ["الملفات الناتجة", task.outputs],
                ["ما تبقى", task.remaining],
                ["أخطاء سابقة", task.errors],
              ] as [string, string[]][]).map(([label, items]) => (
                <div className="task-state-list" key={label}>
                  <strong>{t(label)}</strong>
                  {items.length ? (
                    <ul>{items.map(item => <li key={item}>{tSystem(item)}</li>)}</ul>
                  ) : (
                    <p>{t("لا شيء مسجل بعد.")}</p>
                  )}
                </div>
              ))}
              {task.decisionNeeded && (
                <MicroNote>{tSystem(task.decisionNeeded)}</MicroNote>
              )}
              <div className="modal-footer">
                <button className="btn small" onClick={() => setEditing(task)}>
                  {t("تحديث الملف")} <ArrowUpLeft size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel">
          <Empty
            title={t("لا توجد ملفات حالة بعد.")}
            detail={t("أنشئ ملف حالة لأول مهمة كي يستطيع البديل إكمالها من نفس النقطة دون إعادة المكتمل.")}
            icon={ClipboardList}
            action={t("إنشاء أول ملف حالة")}
            onAction={() => setEditing("new")}
          />
        </div>
      )}
      {editing !== null && (
        <TaskStateEditor task={editing === "new" ? null : editing} p={p} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
export function Agents(p: Props) {
  const { navigate } = p;
  const [selected, setSelected] = useState<string | null>(null);
  const list = [
    {
      name: "وكيل المحتوى",
      role: "محررك ومخطط النشر",
      description:
        "بحث الأفكار، إعداد النصوص والعناوين، وتجهيز خطة محتوى أصلي للمراجعة.",
      icon: Clapperboard,
      tone: "purple",
      tags: ["كتابة النصوص", "خطة النشر", "مراجعة الحقوق"],
    },
    {
      name: "وكيل الكتب",
      role: "من الفكرة إلى مخطوط",
      description:
        "تخطيط الكتب، تنظيم الفصول، ومراجعة اللغة. يبدأ بمسودة واحدة قبل التوسع.",
      icon: BookOpen,
      tone: "blue",
      tags: ["تقسيم الفصول", "قصص أصلية", "تدقيق لغوي"],
    },
    {
      name: "وكيل الأطفال",
      role: "خيال آمن، بقواعد واضحة",
      description:
        "قصص وأفكار مناسبة للعمر، مع مراجعة بشرية إلزامية للسلامة والخصوصية.",
      icon: Baby,
      tone: "amber",
      tags: ["قصص الأطفال", "مراجعة العمر", "كتب التلوين"],
    },
    {
      name: "وكيل التصميم",
      role: "أفكار تتحول إلى منتجات",
      description:
        "موجزات تصميم أصلي للطباعة عند الطلب، ومراجعة العلامات التجارية قبل الإنتاج.",
      icon: Shirt,
      tone: "rose",
      tags: ["موجز التصميم", "أفكار الملابس", "مراجعة الأصالة"],
    },
  ];
  return (
    <>
      <PageHeading
        label={t("فريقك الرقمي")}
        title={t("وكلاء متخصصون. قرار واحد لك.")}
        detail={t(
          "هذه أدوار جاهزة للتهيئة، وليست وكلاء يعملون الآن. اختر مزودًا واختبره قبل التفعيل."
        )}
      />
      <div className="approval-notice">
        <Bot size={23} />
        <div>
          <strong>{t("ابدأ بأدوات محلية، ثم تطوّر عند الحاجة.")}</strong>
          <p>
            {t(
              "Ollama وQwen3 خيار بداية للكتابة. لا رسوم API محلية، لكن تشغيلهما يحتاج جهازًا مناسبًا."
            )}
          </p>
        </div>
        <button
          className="text-button"
          onClick={() => navigate("/integrations")}
        >
          {t("مصادر الأدوات")}
          <ArrowUpLeft size={15} />
        </button>
      </div>
      <div className="agent-grid">
        {list.map(a => (
          <article className="panel agent-card" key={t(a.name)}>
            <div className="agent-top">
              <IconBox icon={a.icon} tone={a.tone} size={49} />
              <Badge>{t("غير متصل")}</Badge>
            </div>
            <h2>{t(a.name)}</h2>
            <small className="project-category">{t(a.role)}</small>
            <p>{t(a.description)}</p>
            <div className="agent-capabilities">
              {a.tags.map(tag => (
                <Badge key={tag}>{t(tag)}</Badge>
              ))}
            </div>
            <div className="agent-provider">
              <span>{t("المزود المقترح")}</span>
              <strong>Ollama / Qwen3</strong>
            </div>
            <button className="btn" onClick={() => setSelected(a.name)}>
              {t("إعدادات الوكيل")}
              <ArrowUpLeft size={15} />
            </button>
          </article>
        ))}
      </div>
      <div className="locked-module">
        <IconBox icon={Lock} size={47} />
        <div>
          <h3>{t("وكيل الاستثمار والتداول")}</h3>
          <p>
            {t("مرحلة مستقبلية مقفلة. لا اتصال بوسيط ولا تداول بأموال حقيقية.")}
          </p>
        </div>
        <Badge>{t("مقفل حاليًا")}</Badge>
      </div>
      <TaskStatesPanel {...p} />
      <div className="section-spacer">
        <SectionHead
          title={t("دستور Tarezo ومستويات الأوامر")}
          subtitle={t("قانون ثابت يلغي أي تفويض عام سابق")}
        />
      </div>
      <div className="constitution-grid">
        <article className="panel constitution-card green">
          <Badge tone="green">{t("أخضر — نفذ مباشرة")}</Badge>
          <p>{t("البحث والتحليل، تجهيز المسودات والجداول والتقارير، ترتيب الملفات، إصلاح الأخطاء البسيطة.")}</p>
        </article>
        <article className="panel constitution-card amber">
          <Badge tone="amber">{t("أصفر — نفذ ثم أبلغ")}</Badge>
          <p>{t("تعديل بسيط على خطة معتمدة، تبديل أداة مجانية ببديلة مجانية، إعادة ترتيب أولويات أسبوع معتمد.")}</p>
        </article>
        <article className="panel constitution-card red">
          <Badge tone="gray">{t("أحمر — ممنوع دون «موافق»")}</Badge>
          <p>{t("فتح حسابات أو تسجيل الدخول، طلب أو استخدام الهاتف أو Gmail أو كلمة السر أو OTP، نشر فعلي، تغيير سعر، حذف، إنفاق، مراسلة أي جهة باسم المالك.")}</p>
        </article>
      </div>
      <MicroNote>
        {t("لن تُسلَّم حسابات المالك أبدًا. النظام يجهز كل شيء، والمالك ينشر أو يجدول بنفسه من المنصات الرسمية فقط. رقم نجاح القناة الأولى المقترح لفتح الثانية: 1000 مشترك و100,000 مشاهدة عضوية و3 فيديوهات فوق 10,000 مشاهدة وصفر إنذارات خلال 90 يومًا وبعد 24 فيديو على الأقل.")}
      </MicroNote>
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={t(selected || "إعداد الوكيل")}
        subtitle={t("هذا الوكيل غير متصل، ولم يُفعّل أي نموذج أو استدعاء مدفوع.")}
      >
        <div className="form-stack">
          <label>
            {t("المزود المقترح")}
            <input className="field" value="Ollama / Qwen3" readOnly />
          </label>
          <MicroNote>
            {t(
              "تبديل المزود سيحتاج موصلًا معتمدًا واختبارًا. لا تدخل مفاتيح API في المتصفح أو المحادثة. سنستخدم تخزين الأسرار الخاص بالخادم عند الربط."
            )}
          </MicroNote>
          <p style={{ fontSize: 13, lineHeight: 1.9 }}>
            {t(
              "يمكنك الآن إنشاء مسارات ومراجعة قوالب تحريرية داخلية. التوليد الفعلي بالذكاء الاصطناعي يحتاج نقطة اتصال وحوسبة متاحة."
            )}
          </p>
        </div>
        <div className="modal-footer">
          <button
            className="btn primary"
            onClick={() => {
              setSelected(null);
              navigate("/integrations");
            }}
          >
            {t("مراجعة التكاملات")}
            <ArrowUpLeft size={15} />
          </button>
        </div>
      </Modal>
    </>
  );
}
const services = [
  {
    name: "WhatsApp",
    letter: "W",
    desc: "إرسال تفاصيل الإجراء واستقبال قرار المالك. يحتاج Meta Cloud API ورقمًا وقوالب معتمدة وWebhook.",
    state: "بانتظار الربط",
    kind: "موافقة المالك",
    link: "https://developers.facebook.com/docs/whatsapp/cloud-api/overview/",
    note: "لا رسائل تُرسل حاليًا. الربط يحتاج بيانات حسابك واختبار توقيع الرد وربطه بالطلب. نبدأ ببيئة اختبار قبل أي رسائل إنتاج أو تكلفة.",
  },
  {
    name: "n8n Community",
    letter: "n8n",
    desc: "محرك أتمتة خارجي اختياري للاستخدام الخاص. المحرر الحالي داخل Tarezo ليس نسخة n8n مدمجة.",
    state: "غير متصل",
    kind: "تنسيق الأتمتة",
    link: "https://docs.n8n.io/deploy/host-n8n",
    note: "Community مجاني للاستخدام الذاتي وفق ترخيصه. يحتاج استضافة مستقلة مناسبة. لا n8n Cloud مدفوع أو تشغيل دائم مفعل هنا.",
  },
  {
    name: "Ollama",
    letter: "O",
    desc: "تشغيل نماذج كتابة محلية مثل Qwen3. يوفر واجهة أدوات، ويحتاج حوسبة وجهازًا مناسبًا.",
    state: "غير متصل",
    kind: "نماذج محلية",
    link: "https://docs.ollama.com/capabilities/tool-calling",
    note: "لا نموذج محلي مثبت داخل هذه الاستضافة. تشغيل محلي لا يعني API سحابي مجاني. راجع ترخيص وزن النموذج ومواصفات جهازك قبل الربط.",
  },
  {
    name: "YouTube",
    letter: "Y",
    desc: "محتوى قصير أصلي ومملوك أو مرخص. الربح وأذونات النشر يعتمدان على شروط المنصة وبلدك.",
    state: "غير متصل",
    kind: "نشر المحتوى",
    link: "https://support.google.com/youtube/answer/1311392",
    note: "لن تُرفع فيديوهات دون ربط OAuth وحقوق المحتوى ومراجعة واضحة. تقسيم مسلسل مملوك لطرف آخر ليس طريقًا مضمونًا أو مسموحًا للربح.",
  },
  {
    name: "Amazon KDP",
    letter: "K",
    desc: "تجهيز كتب وقصص أصلية للبيع. النشر في البداية يدوي بعد مراجعة الكتاب وأهلية حسابك.",
    state: "نشر يدوي لاحقًا",
    kind: "الكتب والقصص",
    link: "https://kdp.amazon.com/",
    note: "لا تكامل API عام للنشر مفعّل في Tarezo. يحتاج حسابك وبيانات السحب والضرائب، والإفصاح عن المحتوى المولد بالذكاء الاصطناعي وفق السياسة.",
  },
  {
    name: "Gumroad",
    letter: "G",
    desc: "بيع ملفات رقمية دون اشتراك شهري أساسي، مع رسوم عند البيع وشروط لوسيلة السحب.",
    state: "غير متصل",
    kind: "المنتجات الرقمية",
    link: "https://gumroad.com/pricing",
    note: "هناك رسوم عند البيع، وليس ربحًا مجانيًا مضمونًا. نتحقق من بلدك ووسيلة السحب أولًا. لم يُنشأ متجر أو يُرفع منتج.",
  },
  {
    name: "Printful",
    letter: "P",
    desc: "طباعة عند الطلب دون مخزون. قد تحتاج دفع تكلفة التنفيذ قبل وصول أرباح البيع.",
    state: "غير متصل",
    kind: "طباعة عند الطلب",
    link: "https://www.printful.com/pricing",
    note: "بداية الحساب لا تساوي صفر رأس مال لتنفيذ الطلبات. تكلفة المنتج والشحن تموّل عند التنفيذ؛ لا متجر مربوط أو طلبات شراء مفعلة.",
  },
  {
    name: "Etsy",
    letter: "E",
    desc: "متجر للمنتجات الأصلية والرقمية. قد توجد رسوم فتح متجر وإدراج ومبيعات.",
    state: "بانتظار مراجعة التكلفة",
    kind: "البيع الإلكتروني",
    link: "https://www.etsy.com/legal/fees/",
    note: "ليس خيار بداية بلا كلفة مؤكدة. لا حساب أو إدراج أو رسوم مفعلة هنا. الربط يتطلب مراجعة الأهلية والرسوم أولًا.",
  },
];
export function Integrations(p: Props) {
  const serviceIdsByName: Record<string, string> = {
    WhatsApp: "whatsapp",
    "n8n Community": "n8n",
    Ollama: "ollama",
    YouTube: "youtube",
    "Amazon KDP": "kdp",
    Gumroad: "gumroad",
    Printful: "printful",
    Etsy: "etsy",
  };
  const connectionStatusLabel: Record<string, string> = {
    "not-connected": "غير متصل",
    planned: "مخطط للربط",
    blocked: "محظور بانتظار مراجعة",
  };
  const [selected, setSelected] = useState<(typeof services)[number] | null>(
    null
  );
  return (
    <>
      <PageHeading
        label={t("كل أدواتك، في مكان واحد")}
        title={t("اربط عندما تكون جاهزًا.")}
        detail={t(
          "الحالة هنا تعكس الاتصال الفعلي. لا بيانات تجريبية تُعرض كأنها حسابات مربوطة."
        )}
      />
      <MicroNote>
        {t(
          "محرك الأتمتة الداخلي في Tarezo ينفذ المسارات محليًا داخل الموقع فقط. لا مفاتيح API تُحفظ هنا أبدًا؛ الربط الخارجي الفعلي لاحقًا بأسرار خادم وتفويض منصة وبموافقة منفصلة لكل خدمة."
        )}
      </MicroNote>
      <div className="service-grid">
        {services.map(s => {
          const serviceId = serviceIdsByName[s.name];
          const saved = (p.data.connections ?? []).find(
            item => item.serviceId === serviceId
          );
          const savedStatus = saved?.status ?? "not-connected";
          return (
          <article className="panel service-card" key={s.name}>
            <div className="service-top">
              <span
                className="service-letter"
                style={{ fontSize: s.letter.length > 1 ? 13 : 19 }}
              >
                {s.letter}
              </span>
              <Badge
                tone={
                  savedStatus === "planned"
                    ? "amber"
                    : savedStatus === "blocked"
                      ? "gray"
                      : "gray"
                }
              >
                {t(connectionStatusLabel[savedStatus])}
              </Badge>
            </div>
            <h2 dir="ltr" style={{ textAlign: "start" }}>
              {s.name}
            </h2>
            <p>{t(s.desc)}</p>
            <div className="service-meta">
              <PlugZap size={13} />
              {t(s.kind)}
            </div>
            <div className="service-actions">
              <select
                className="field"
                aria-label={t("حالة الاتصال")}
                value={savedStatus}
                disabled={p.pending}
                onChange={e =>
                  p.execute({
                    type: "setConnectionStatus",
                    serviceId: serviceId as never,
                    status: e.target.value as never,
                  })
                }
              >
                <option value="not-connected">
                  {t("غير متصل")}
                </option>
                <option value="planned">{t("مخطط للربط")}</option>
                <option value="blocked">
                  {t("محظور بانتظار مراجعة")}
                </option>
              </select>
              <button
                className="btn small"
                disabled={p.pending}
                onClick={() =>
                  p.execute({
                    type: "checkConnection",
                    serviceId: serviceId as never,
                  })
                }
              >
                {t("فحص داخلي")}
              </button>
            </div>
            <button className="btn" onClick={() => setSelected(s)}>
              {t("متطلبات الربط")}
              <ArrowUpLeft size={14} />
            </button>
          </article>
          );
        })}
      </div>
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || t("التكامل")}
        subtitle={t("المعلومات التالية خطة إعداد، وليست اتصالًا مفعّلًا.")}
      >
        <div className="form-stack">
          <MicroNote>{t(selected?.note || "")}</MicroNote>
          {selected?.name === "WhatsApp" && (
            <label>
              {t("رقم المالك المحفوظ")}
              <input
                className="field"
                value={p.data.settings.ownerPhone || t("لم تضف رقمًا بعد")}
                readOnly
                dir="ltr"
              />
            </label>
          )}
          <p style={{ fontSize: 13, lineHeight: 1.9 }}>
            {t(
              "لا تُعرض مفاتيح API أو تُخزن في المتصفح. سنستخدم أسرار الخادم وتفويض المنصة عند تفعيل موصل حقيقي."
            )}
          </p>
        </div>
        <div className="modal-footer">
          {selected?.name === "WhatsApp" && (
            <button
              className="btn"
              onClick={() => {
                setSelected(null);
                p.navigate("/settings");
              }}
            >
              {t("إعداد رقم المالك")}
            </button>
          )}
          <a
            className="btn primary"
            href={selected?.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("التوثيق الرسمي")}
            <ExternalLink size={15} />
          </a>
        </div>
      </Modal>
    </>
  );
}
export function Revenue(p: Props) {
  return (
    <>
      <PageHeading
        label={t("النمو، خطوة بخطوة")}
        title={t("الأرقام الحقيقية فقط.")}
        detail={t(
          "لا مصدر مالي أو متجر متصل بعد. ستظهر التقارير عند وصول بيانات مبيعات موثقة."
        )}
      />
      <div className="revenue-top">
        {[
          ["إجمالي الإيرادات", "$0.00", "لم تصل بيانات من مصدر مالي"],
          ["المبيعات المسجلة", "0", "لا متجر متصل حاليًا"],
          ["الإنفاق الخارجي", "$0.00", "لا عمليات شراء ينفذها هذا التطبيق"],
        ].map(([label, value, note]) => (
          <article className="panel revenue-stat" key={t(label)}>
            <span>{t(label)}</span>
            <h2 dir="ltr">{value}</h2>
            <p>{t(note)}</p>
          </article>
        ))}
      </div>
      <div className="panel">
        <SectionHead
          title={t("أداء مشاريعك")}
          action={t("مراجعة التكاملات")}
          onAction={() => p.navigate("/integrations")}
        />
        <Empty
          title={t("رسم الأداء يبدأ ببيانات حقيقية.")}
          detail={t(
            "اربط مصدرًا معتمدًا بعد مراجعة الأهلية. لن نعرض توقعات أو أرباحًا وهمية بدلًا من مبيعاتك."
          )}
          icon={TrendingUp}
          action={t("عرض مصادر البيع")}
          onAction={() => p.navigate("/integrations")}
        />
      </div>
      <div className="section-spacer">
        <h2>{t("خارطة نمو مدروسة")}</h2>
      </div>
      <section className="panel growth-steps">
        {[
          ["01", "فكرة أصلية", "اختر مشروعًا واحدًا وجمهورًا واضحًا."],
          ["02", "منتج صغير", "جهّز مسودة وراجع الجودة والحقوق."],
          ["03", "بيع واختبار", "أطلق بعد ربط الحسابات ومراجعة التكلفة."],
          ["04", "توسّع بالأرباح", "حسّن الأدوات بعد تسجيل عائد فعلي."],
        ].map(([n, title, desc]) => (
          <div className="growth-step" key={n}>
            <span>{n}</span>
            <h3>{t(title)}</h3>
            <p>{t(desc)}</p>
          </div>
        ))}
      </section>
      <div className="locked-module">
        <IconBox icon={Lock} size={44} />
        <div>
          <h3>{t("الاستثمار والتداول — ليس الآن")}</h3>
          <p>
            {t(
              "مكان محفوظ للمرحلة المستقبلية. لا حساب وسيط أو أوامر تداول أو توصيات شراء تلقائية."
            )}
          </p>
        </div>
        <Badge>{t("مقفل")}</Badge>
      </div>
    </>
  );
}
export function Security(
  p: Props & {
    twoFactorEnabled: boolean;
    onTwoFactor: () => void;
    onExport: () => void;
  }
) {
  const [filter, setFilter] = useState("all");
  const checks = [
    {
      icon: LockKeyhole,
      title: "الوصول للمالك فقط",
      detail:
        "التحقق من الهوية يحدث في الخادم لكل قراءة وكتابة، وليس عبر إخفاء الأزرار.",
      badge: "مطبّق",
      tone: "green",
    },
    {
      icon: Fingerprint,
      title: "التحقق بخطوتين",
      detail: p.twoFactorEnabled
        ? "التحقق برمز تطبيق المصادقة مفعّل على حسابك."
        : "تفعيل اختياري حقيقي عبر تطبيق المصادقة. غير مفعّل حتى تُكمل الإعداد.",
      badge: p.twoFactorEnabled ? "مفعّل" : "يحتاج إعدادًا",
      tone: p.twoFactorEnabled ? "green" : "amber",
    },
    {
      icon: ShieldCheck,
      title: "بوابة موافقة وإيقاف طارئ",
      detail:
        "لا تستهلك الموافقة مرتين، وتعديل المسار يبطل طلبات الإصدار القديم. الخادم يمنع التنفيذ وقت الإيقاف.",
      badge: "مطبّق",
      tone: "green",
    },
    {
      icon: KeyRound,
      title: "الأسرار وطلبات التغيير",
      detail:
        "لا مفاتيح API في العميل. طلبات التغيير تستخدم JSON وترويسة مخصصة، دون سماح CORS عام.",
      badge: "طبقة تطبيق",
      tone: "green",
    },
    {
      icon: Database,
      title: "نسخ بياناتك واستعادتها",
      detail:
        "يمكن تنزيل نسخة JSON من مساحة العمل. النسخ الاحتياطي التلقائي والاستعادة لم يفعّلا بعد.",
      badge: "تصدير يدوي",
      tone: "blue",
    },
    {
      icon: Shield,
      title: "WAF وفخاخ التسلل",
      detail:
        "لا جدار مستقل أو فخاخ مفعلة. يلزم إعداد البنية واختبارها قبل الادعاء بوجود حماية DDoS.",
      badge: "مرحلة لاحقة",
      tone: "gray",
    },
  ];
  return (
    <>
      <PageHeading
        label={t("حماية واضحة، دون مبالغة")}
        title={t("مساحتك الخاصة. بقواعد ثابتة.")}
        detail={t(
          "الاختبارات تقلل المخاطر، لكنها لا تعني استحالة الاختراق. نعرض ما طُبّق وما يحتاج إعدادًا."
        )}
      />
      <div className="security-grid">
        {checks.map((c, i) => (
          <article className="panel security-card" key={t(c.title)}>
            <IconBox icon={c.icon} tone={c.tone} size={43} />
            <div>
              <h3>{t(c.title)}</h3>
              <p>{t(c.detail)}</p>
              <Badge tone={c.tone}>{t(c.badge)}</Badge>
              {i === 1 && (
                <div>
                  <button className="btn small" onClick={p.onTwoFactor}>
                    {p.twoFactorEnabled
                      ? t("إدارة التحقق بخطوتين")
                      : t("تفعيل التحقق بخطوتين")}
                  </button>
                </div>
              )}
              {i === 4 && (
                <div>
                  <button className="btn small" onClick={p.onExport}>
                    <FileJson size={14} />
                    {t("تصدير مساحة العمل")}
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="section-spacer">
        <SectionHead
          title={t("سجل المراقبة")}
          subtitle={t(
            "قرارات وتحديثات التطبيق، وليس سجل شبكة أو كشف اختراق كامل"
          )}
        />
      </div>
      <div className="filter-tabs page-tabs">
        {[
          ["all", "كل النشاط"],
          ["success", "عمليات داخلية"],
          ["warning", "تنبيهات"],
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
      <div className="panel table-scroll">
        <table className="log-table">
          <tbody>
            {p.data.activity
              .filter(a => filter === "all" || a.type === filter)
              .map(a => (
                <tr key={a.id}>
                  <td>
                    {new Date(a.createdAt).toLocaleString(dateLocale(), {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>
                    <strong>{tSystem(a.title)}</strong>
                    <p>{tSystem(a.detail)}</p>
                  </td>
                  <td>
                    <Badge
                      tone={
                        a.type === "success"
                          ? "green"
                          : a.type === "warning"
                            ? "amber"
                            : "blue"
                      }
                    >
                      {a.type === "success"
                        ? t("داخلي")
                        : a.type === "warning"
                          ? t("تنبيه")
                          : t("معلومة")}
                    </Badge>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Settings(
  p: Props & {
    onExport: () => void;
    onTwoFactor: () => void;
    twoFactorEnabled: boolean;
  }
) {
  const [phone, setPhone] = useState(p.data.settings.ownerPhone);
  const [budget, setBudget] = useState(String(p.data.settings.dailyBudget));
  const [aiRouting, setAiRouting] = useState<AiRouting>(p.data.settings.aiRouting ?? DEFAULT_AI_ROUTING);
  useEffect(() => {
    setPhone(p.data.settings.ownerPhone);
    setBudget(String(p.data.settings.dailyBudget));
    setAiRouting(p.data.settings.aiRouting ?? DEFAULT_AI_ROUTING);
  }, [p.data.settings.ownerPhone, p.data.settings.dailyBudget, p.data.settings.aiRouting]);
  return (
    <>
      <PageHeading
        label={t("تحكم يناسبك")}
        title={t("إعدادات مساحة عملك.")}
        detail={t(
          "إعدادات المالك محفوظة في قاعدة البيانات. لا تمنح الميزانية هنا تفويضًا لإنفاق خارجي."
        )}
      />
      <div className="settings-grid">
        <section className="panel settings-card">
          <h2>{t("المعلومات والتكلفة")}</h2>
          <p>
            {t(
              "الرقم إعداد تخطيطي لربط واتساب لاحقًا، ولن تُرسل إليه رسائل الآن."
            )}
          </p>
          <form
            onSubmit={e => {
              e.preventDefault();
              p.execute({
                type: "saveSettings",
                ownerPhone: phone.trim(),
                dailyBudget: Number(budget),
                aiRouting,
              });
            }}
            className="form-stack"
          >
            <label>
              {t("اسم مساحة العمل")}
              <input
                className="field"
                value={t("Tarezo — مساحة خاصة")}
                readOnly
              />
            </label>
            <label>
              {t("رقم واتساب للمالك")}
              <input
                className="field"
                type="tel"
                dir="ltr"
                placeholder="+212600000000"
                value={phone}
                maxLength={16}
                onChange={e => setPhone(e.target.value)}
              />
            </label>
            <label>
              {t("حد الميزانية اليومي المخطط — USD")}
              <input
                className="field"
                type="number"
                min="0"
                max="1000000000"
                step="0.01"
                value={budget}
                onChange={e => setBudget(e.target.value)}
              />
            </label>
            <MicroNote>
              {t(
                "البداية بحد صفر. هذا حقل تخطيط وليس محفظة أو نظام دفع؛ لا تكاليف فعلية تُنفذ من هذا التطبيق."
              )}
            </MicroNote>
            <section className="panel" style={{ padding: 16, display: "grid", gap: 14 }}>
              <div>
                <h3 style={{ margin: "0 0 6px" }}>{t("توزيع المهام على النماذج")}</h3>
                <p style={{ margin: 0 }}>{t("اختر مزودًا ومعرّف موديل لكل مهمة. هذه إعدادات محفوظة فقط؛ لا يبدأ توليد أو اتصال تلقائي.")}</p>
              </div>
              {([
                ["pipScenario", "سيناريو Pip Post"],
                ["books", "كتابة الكتب"],
                ["quickTasks", "المهام السريعة"],
              ] as const).map(([task, title]) => {
                const route = aiRouting[task];
                const update = (patch: Partial<typeof route>) => setAiRouting(current => ({ ...current, [task]: { ...current[task], ...patch } }));
                return (
                  <div key={task} className="form-stack" style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                    <strong>{t(title)}</strong>
                    <label>{t("المزود الأساسي")}
                      <select className="field" value={route.provider} onChange={e => update({ provider: e.target.value as AiProviderId })}>
                        {AI_PROVIDER_IDS.map(provider => <option key={provider} value={provider}>{AI_PROVIDER_LABELS[provider]}</option>)}
                      </select>
                    </label>
                    <label>{t("معرّف الموديل الأساسي")}
                      <input className="field" dir="ltr" maxLength={160} placeholder={t("أدخل معرّف الموديل من قائمة المزود") } value={route.modelId} onChange={e => update({ modelId: e.target.value })} />
                    </label>
                    <label>{t("المزود الاحتياطي")}
                      <select className="field" value={route.fallbackProvider} onChange={e => update({ fallbackProvider: e.target.value as AiProviderId })}>
                        {AI_PROVIDER_IDS.map(provider => <option key={provider} value={provider}>{AI_PROVIDER_LABELS[provider]}</option>)}
                      </select>
                    </label>
                    <label>{t("معرّف الموديل الاحتياطي")}
                      <input className="field" dir="ltr" maxLength={160} placeholder={t("أدخل معرّف الموديل الاحتياطي") } value={route.fallbackModelId} onChange={e => update({ fallbackModelId: e.target.value })} />
                    </label>
                  </div>
                );
              })}
              <MicroNote>{t("الإعداد الافتراضي: Pip على Gemini، الكتب على OpenAI، والمهام السريعة على Groq؛ OpenRouter وDeepSeek متاحان كبدائل يدوية. لا يحدث تحويل تلقائي عند الفشل.")}</MicroNote>
            </section>
            <div className="settings-actions">
              <button
                type="submit"
                className="btn primary"
                disabled={
                  p.pending ||
                  !Number.isFinite(Number(budget)) ||
                  Number(budget) < 0
                }
              >
                <Save size={16} />
                {t("حفظ الإعدادات")}
              </button>
            </div>
          </form>
        </section>
        <section className="panel settings-card">
          <h2>{t("قواعد التشغيل")}</h2>
          <p>{t("قواعد ثابتة تحافظ على القرار في يدك.")}</p>
          <div className="setting-row">
            <div>
              <h3>{t("موافقة المالك قبل التنفيذ")}</h3>
              <p>{t("إلزامية لكل تشغيل داخلي، ولا يمكن تعطيلها.")}</p>
            </div>
            <Badge tone="green">
              <Check size={12} />
              {t("إلزامية")}
            </Badge>
          </div>
          <div className="setting-row">
            <div>
              <h3>{t("التحقق بخطوتين")}</h3>
              <p>{t("رمز من تطبيق مصادقة على هاتفك.")}</p>
            </div>
            <button className="btn small" onClick={p.onTwoFactor}>
              {p.twoFactorEnabled ? t("إدارة") : t("إعداد")}
            </button>
          </div>
          <div className="setting-row">
            <div>
              <h3>{t("العمل على مدار الساعة")}</h3>
              <p>{t("لم تُفعّل استضافة عامل دائم أو جدولة خارجية.")}</p>
            </div>
            <Badge>{t("غير مفعّل")}</Badge>
          </div>
          <div className="setting-row">
            <div>
              <h3>{t("الاستثمار والتداول")}</h3>
              <p>{t("وحدة مستقبلية غير متصلة.")}</p>
            </div>
            <Lock size={17} />
          </div>
          <div className="settings-actions">
            <button className="btn" onClick={p.onExport}>
              <Download size={15} />
              {t("تصدير بياناتي")}
            </button>
            <button
              className="btn danger"
              disabled={p.pending}
              onClick={() =>
                p.execute({
                  type: "setEmergency",
                  enabled: !p.data.settings.emergencyStop,
                })
              }
            >
              <CircleStop size={15} />
              {p.data.settings.emergencyStop
                ? t("رفع الإيقاف")
                : t("إيقاف طارئ")}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
export function Planner(p: Props) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "owner" | "assistant"; text: string }[]
  >([
    {
      role: "assistant",
      text: "أنا مساعد التخطيط في Tarezo. أستطيع تنظيم الخطوات بقواعد محلية، لكنني غير متصل بنموذج ذكاء اصطناعي الآن.\nاكتب نوع المشروع: كتاب، محتوى، أطفال أو ملابس، وسأقترح مسار بداية دون تنفيذ أو إنفاق.",
    },
  ]);
  const send = () => {
    const text = input.trim();
    if (!text) return;
    let answer =
      "ابدأ بمشروع واحد وفكرة أصلية. حدد الجمهور، جهّز موجزًا، ثم اطلب قالب مسودة وراجعه من مركز الموافقات. ربط المنصات والتوليد AI يأتيان بعد إعداد المزود. لا تنفيذ تلقائي الآن.";
    if (/كتاب|قصة|قصص|book|story/i.test(text))
      answer =
        "مسار مقترح للكتاب:\n1. حدد القارئ والفكرة الأصلية.\n2. اكتب فهرسًا وموجزًا لكل فصل.\n3. اطلب قالب مسودة داخل المكتبة ووافق عليه.\n4. راجع اللغة والحقوق يدويًا.\n5. جهز PDF أو EPUB لاحقًا، ثم انشر يدويًا بعد التحقق من أهلية KDP أو Gumroad.\nهذه خطة محلية ثابتة، وليست كتابًا مولدًا أو تقدير أرباح.";
    else if (/طفل|أطفال|تلوين|child|kid/i.test(text))
      answer =
        "مسار مقترح للأطفال:\n1. اختر عمرًا محددًا ورسالة تعليمية واحدة.\n2. خطط قصة قصيرة بلغة بسيطة.\n3. راجع ملاءمة المحتوى والخصوصية بشريًا.\n4. توليد الصور يحتاج موصلًا ونموذجًا بترخيص مناسب.\n5. لا نشر قبل مراجعة الحقوق والسلامة.\nيمكنك الآن طلب قالب تحريري داخلي فقط.";
    else if (/ملابس|تصميم|تيشرت|shirt|fashion/i.test(text))
      answer =
        "مسار مقترح للملابس:\n1. اكتب موجزًا لتصميم أصلي دون علامات تجارية.\n2. جهز الرسم باستخدام أداة محلية مناسبة.\n3. راجع الطباعة والألوان والحقوق.\n4. تحقق من تكلفة المنتج والشحن؛ Printful قد يحتاج تمويل التنفيذ قبل وصول أرباحك.\n5. لا رفع أو شراء تلقائي من Tarezo حاليًا.";
    else if (/فيديو|محتوى|مسلسل|video|content/i.test(text))
      answer =
        "مسار مقترح للمحتوى:\n1. اختر موضوعًا أصليًا بدل إعادة رفع مسلسل دون ترخيص.\n2. اكتب نصًا قصيرًا وعنوانًا واضحًا.\n3. حرر مادة تملكها أو مرخصة باستخدام FFmpeg.\n4. راجع الصوت والترجمة والحقوق.\n5. النشر يحتاج ربط حسابك وأهلية المنصة.\nالمساعد لا يتصفح الترندات أو يولد فيديوهات الآن.";
    setMessages(v => [
      ...v.slice(-18),
      { role: "owner", text },
      { role: "assistant", text: answer },
    ]);
    setInput("");
  };
  return (
    <>
      <PageHeading
        label="Tarezo Assistant"
        title={t("رتّب فكرتك قبل تنفيذها.")}
        detail={t(
          "مساعد تخطيطي بقواعد محلية، غير متصل بنموذج AI. لا يقرأ أو يعدل كود الموقع ولا ينفذ إجراءات."
        )}
      />
      <div className="panel chat-box">
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-message ${m.role}`}>
              <small>
                {m.role === "owner" ? t("أنت") : t("Tarezo · تخطيط محلي")}
              </small>
              {m.role === "assistant" ? t(m.text) : m.text}
            </div>
          ))}
        </div>
        <form
          className="chat-input"
          onSubmit={e => {
            e.preventDefault();
            send();
          }}
        >
          <input
            className="field"
            placeholder={t("اكتب فكرة مشروعك…")}
            value={input}
            maxLength={2000}
            onChange={e => setInput(e.target.value)}
          />
          <button
            className="btn primary"
            disabled={!input.trim()}
            type="submit"
          >
            <Send size={16} />
            {t("إرسال")}
          </button>
        </form>
      </div>
      <div className="editor-notes">
        <div className="panel">
          <Workflow size={23} />
          <h3>{t("حوّل الفكرة إلى مسار")}</h3>
          <p>
            {t("رتّب خطوات المشروع في المحرر واحفظ الإصدار قبل طلب المراجعة.")}
          </p>
          <button
            className="text-button"
            onClick={() => p.navigate("/workflows")}
          >
            {t("فتح المحرر")}
            <ArrowUpLeft size={15} />
          </button>
        </div>
        <div className="panel">
          <Bot size={23} />
          <h3>{t("التوليد الفعلي يحتاج مزودًا")}</h3>
          <p>
            {t(
              "عند ربط نموذج معتمد سنختبر الجودة والترخيص والتكلفة، دون وصول تلقائي للمال أو الكود."
            )}
          </p>
          <button className="text-button" onClick={() => p.navigate("/agents")}>
            {t("عرض الوكلاء")}
            <ArrowUpLeft size={15} />
          </button>
        </div>
      </div>
    </>
  );
}
