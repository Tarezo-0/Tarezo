import { t, tSystem } from "@/lib/i18n";
import { useState } from "react";
import type { Workspace } from "@shared/tarezo";
import type { ConnectServiceId } from "@shared/connect";
import { Badge, MicroNote } from "./UI";
import { PageHeading } from "./WorkViews";
import type { Execute } from "./types";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, Check, ExternalLink, KeyRound, Loader2, Play, Sparkles } from "lucide-react";
import { AI_PROVIDER_IDS, AI_TASK_IDS, AI_TASK_LABELS, DEFAULT_AI_ROUTING, type AiProviderId, type AiTaskId } from "@shared/ai-routing";

type Props = { data: Workspace; navigate: (path: string) => void; execute: Execute; pending: boolean; onCreate: (kind: "project" | "workflow" | "draft") => void; onApproval: (a: Workspace["approvals"][number]) => void; onProject: (p: Workspace["projects"][number]) => void };
type Step = { label: string; hint: string; url: string; cta: string; paste?: boolean };
type Service = { id: ConnectServiceId; title: string; note?: string; needsKey: boolean; manualGuide?: boolean; steps: Step[] };

const SERVICES: Service[] = [
  {
    id: "video-tool", title: "أداة توليد فيديو مجانية", needsKey: false,
    steps: [
      { label: "سجّل حسابًا مجانيًا في Pika", hint: "اضغط الزر وسجّل بحسابك. لا تدخل بطاقة دفع.", url: "https://pika.art/", cta: "افتح صفحة التسجيل في Pika" },
      { label: "افتح أداة التوليد وارفع الصورة المرجعية", hint: "في Pika افتح إنشاء فيديو، ارفع صورة Pip وBruno كمرجع بصري إن ظهر خيار الصورة المرجعية.", url: "https://pika.art/", cta: "افتح أداة التوليد" },
      { label: "الصق برومبت المشهد ثم حمّل الناتج", hint: "انسخ برومبت المشهد من صندوق التوليد في خط إنتاج Pip Post، الصقه هنا، ولّد، ثم حمّل الفيديو.", url: "https://pika.art/", cta: "افتح أداة التوليد" },
      { label: "ارفع الناتج في Tarezo", hint: "ارجع إلى خط إنتاج Pip Post وارفع الفيديو في خانة المشهد نفسه.", url: "/pip-production", cta: "اذهب إلى صندوق التوليد في Tarezo" },
    ],
  },
  {
    id: "dreamina", title: "Dreamina", needsKey: false, manualGuide: true,
    steps: [
      { label: "ولّد المشهد يدويًا بالصورة المرجعية", hint: "ارفع الصورة المرجعية، الصق برومبت المشهد من خط إنتاج Pip Post، ثم نزّل الفيديو وارفعه في Tarezo.", url: "https://dreamina.capcut.com/ai-tool/home?need_login=true&type=video", cta: "افتح مولّد الفيديو في Dreamina" },
    ],
  },
  {
    id: "wan22", title: "Wan 2.2", needsKey: false, manualGuide: true, note: "مرشد يدوي فقط؛ تحقق من ظهور Wan 2.2 في المنصة قبل الاعتماد عليه.",
    steps: [
      { label: "افتح أداة Wan وتحقق من توفر Wan 2.2", hint: "إن ظهر Wan 2.2، اختر صورة إلى فيديو وارفع المرجع والصق البرومبت؛ نزّل الناتج وارفعه إلى Tarezo.", url: "https://wan.video/", cta: "افتح منصة Wan الرسمية" },
    ],
  },
  {
    id: "capcut", title: "CapCut", needsKey: false, manualGuide: true,
    steps: [
      { label: "ركّب المشاهد يدويًا في CapCut", hint: "ارفع المشاهد التي نزّلتها، رتّبها وأضف الصوت، ثم صدّر الفيديو إلى جهازك؛ النشر يبقى يدويًا منك.", url: "https://www.capcut.com/editor", cta: "افتح محرر CapCut" },
    ],
  },
  {
    id: "opencut", title: "OpenCut", needsKey: false, manualGuide: true,
    steps: [
      { label: "ابدأ مشروع تركيب في OpenCut", hint: "أنشئ مشروعًا، استورد المشاهد ورتّبها، ثم صدّر الفيديو؛ لا يتم رفعه أو نشره تلقائيًا.", url: "https://opencut.app/projects", cta: "افتح مشاريع OpenCut" },
    ],
  },
  {
    id: "gemini", title: "Gemini", needsKey: true,
    steps: [{ label: "أنشئ مفتاح Gemini والصقه للفحص", hint: "أنشئ مفتاح API في Google AI Studio، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». البرنامج يستخدم فحص قراءة فقط.", url: "https://aistudio.google.com/apikey", cta: "افتح صفحة مفاتيح Gemini" }],
  },
  {
    id: "openai", title: "OpenAI", needsKey: true,
    steps: [{ label: "أنشئ مفتاح OpenAI والصقه للفحص", hint: "أنشئ مفتاح API من صفحة OpenAI، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص لا يولّد محتوى.", url: "https://platform.openai.com/api-keys", cta: "افتح صفحة مفاتيح OpenAI" }],
  },
  {
    id: "groq", title: "Groq", needsKey: true,
    steps: [{ label: "أنشئ مفتاح Groq والصقه للفحص", hint: "أنشئ مفتاحًا من لوحة Groq، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص يقرأ قائمة النماذج فقط.", url: "https://console.groq.com/keys", cta: "افتح صفحة مفاتيح Groq" }],
  },
  {
    id: "openrouter", title: "OpenRouter", needsKey: true,
    steps: [{ label: "أنشئ مفتاح OpenRouter والصقه للفحص", hint: "أنشئ مفتاحًا من صفحة OpenRouter، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص» للتحقق من قراءة بيانات المفتاح.", url: "https://openrouter.ai/keys", cta: "افتح صفحة مفاتيح OpenRouter" }],
  },
  {
    id: "deepseek", title: "DeepSeek", needsKey: true,
    steps: [{ label: "أنشئ مفتاح DeepSeek والصقه للفحص", hint: "أنشئ مفتاح API من DeepSeek Platform، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص يقرأ قائمة النماذج فقط.", url: "https://platform.deepseek.com/api_keys", cta: "افتح صفحة مفاتيح DeepSeek" }],
  },
  {
    id: "youtube", title: "YouTube", needsKey: true,
    steps: [
      { label: "أنشئ مشروعًا جديدًا في Google Cloud", hint: "سجّل بحساب Google واضغط «إنشاء مشروع» وسمّه Tarezo.", url: "https://console.cloud.google.com/projectcreate", cta: "أنشئ المشروع الآن" },
      { label: "فعّل YouTube Data API v3", hint: "ابحث عن YouTube Data API v3 واضغط «تفعيل». مجاني للاستعمال العادي.", url: "https://console.cloud.google.com/apis/library/youtube.googleapis.com", cta: "فعّل الـAPI الآن" },
      { label: "أنشئ مفتاح API", hint: "اذهب إلى «بيانات الاعتماد» ثم «إنشاء بيانات اعتماد» ثم «مفتاح API» وانسخ المفتاح.", url: "https://console.cloud.google.com/apis/credentials", cta: "أنشئ المفتاح الآن" },
      { label: "الصق المفتاح هنا واضغط فحص", hint: "الصق المفتاح في الخانة بالأسفل واضغط «حفظ وفحص». سنعرض اسم قناتك عند النجاح.", url: "", cta: "", paste: true },
    ],
  },
  {
    id: "meta", title: "Facebook وInstagram (Meta)", needsKey: true, note: "يحتاج صفحة Facebook وحساب Instagram مهنيًا مرتبطًا بها.",
    steps: [
      { label: "أنشئ تطبيقًا في Meta", hint: "افتح developers.facebook.com واضغط «إنشاء تطبيق» واختر الاستعمال التجاري.", url: "https://developers.facebook.com/apps/", cta: "افتح Meta Developers" },
      { label: "أضف منتجَي Facebook Login وInstagram", hint: "من لوحة التطبيق أضف Facebook Login ثم Instagram Graph API.", url: "https://developers.facebook.com/apps/", cta: "افتح لوحة التطبيق" },
      { label: "اربط الصفحة وحساب Instagram المهني", hint: "في إعدادات التطبيق اربط صفحة فيسبوك وحساب إنستغرام المهني المرتبط بها.", url: "https://developers.facebook.com/apps/", cta: "اربط الصفحة والحساب" },
      { label: "أنشئ رمز وصول والصقه هنا", hint: "من مستكشف Graph API أنشئ رمز صفحة طويل الأجل، الصقه بالأسفل ثم اضغط فحص.", url: "https://developers.facebook.com/tools/explorer/", cta: "افتح مستكشف Graph API", paste: true },
    ],
  },
  {
    id: "tiktok", title: "TikTok", needsKey: true, note: "تنبيه صريح: TikTok يراجع التطبيقات وقد يقيّد النشر. البديل الجاهز دائمًا: النشر اليدوي من تطبيق TikTok نفسه.",
    steps: [
      { label: "سجّل كمطوّر في TikTok", hint: "افتح بوابة المطوّرين وسجّل بحساب TikTok أو حساب مطوّر.", url: "https://developers.tiktok.com/", cta: "افتح بوابة مطوّري TikTok" },
      { label: "أنشئ تطبيقًا واطلب إذن النشر", hint: "أنشئ تطبيقًا واطلب صلاحية نشر الفيديو. قد تحتاج مراجعة من TikTok قبل التفعيل الكامل.", url: "https://developers.tiktok.com/apps/", cta: "افتح تطبيقات TikTok" },
      { label: "الصق رمز الوصول هنا", hint: "بعد اعتماد التطبيق انسخ رمز الوصول، الصقه بالأسفل ثم اضغط فحص. إن تأخرت المراجعة، انشر يدويًا من التطبيق.", url: "https://developers.tiktok.com/apps/", cta: "انسخ رمز الوصول", paste: true },
    ],
  },
  {
    id: "kdp", title: "Amazon KDP", needsKey: false, note: "لا يوجد API نشر في KDP. هذا مرشد يدوي فقط، دون ادعاء أتمتة.",
    steps: [
      { label: "افتح حساب KDP وسجّل دخولك", hint: "سجّل بحساب أمازون الخاص بك وادخل لوحة KDP.", url: "https://kdp.amazon.com/", cta: "افتح لوحة KDP" },
      { label: "أنشئ كتابًا ورقيًا جديدًا", hint: "اضغط «إنشاء كتاب ورقي» واملأ العنوان واللغة والوصف من حزمة النشر في Tarezo.", url: "https://kdp.amazon.com/en_US/bookshelf", cta: "افتح رف كتبي" },
      { label: "ارفع المخطوط والغلاف", hint: "ارفع ملف الكتاب والغلاف الجاهزين من مكتبة الإنتاج في Tarezo بعد مراجعتهما.", url: "https://kdp.amazon.com/en_US/bookshelf", cta: "ارفع الملفات في KDP" },
      { label: "راجع المعاينة وانشر بنفسك", hint: "عاين الكتاب صفحة صفحة ثم اضغط نشر من داخل KDP. النشر قرارك وحده.", url: "https://kdp.amazon.com/en_US/bookshelf", cta: "راجع وانشر في KDP" },
    ],
  },
];

function ServiceCard({ svc, p }: { svc: Service; p: Props }) {
  const utils = trpc.useUtils();
  const stateQ = trpc.connect.state.useQuery(undefined, { retry: false });
  const saved = stateQ.data?.[svc.id];
  const [step, setStep] = useState<number | null>(null);
  const current = step ?? saved?.step ?? 0;
  const [secret, setSecret] = useState("");
  const [result, setResult] = useState("");
  const routing = p.data.settings.aiRouting ?? DEFAULT_AI_ROUTING;
  const defaultTestTask = AI_TASK_IDS.find(task => routing[task].provider === svc.id || routing[task].fallbackProvider === svc.id) ?? "pipScenario";
  const [testTask, setTestTask] = useState<AiTaskId>(defaultTestTask);
  const [generationResult, setGenerationResult] = useState<{ ok: boolean; message: string; modelReported: string | null } | null>(null);
  const setStepMut = trpc.connect.setStep.useMutation({ onSuccess: () => utils.connect.state.invalidate() });
  const saveMut = trpc.connect.saveSecret.useMutation({ onSuccess: () => { utils.connect.state.invalidate(); toast.success(t("حُفظ المفتاح مشفّرًا.")); } });
  const checkMut = trpc.connect.check.useMutation({
    onSuccess: d => { setResult(d.message); utils.connect.state.invalidate(); if (d.ok) toast.success(d.message); else toast.error(d.message); },
    onError: e => setResult(e.message),
  });
  const generationMut = trpc.connect.testGeneration.useMutation({
    onSuccess: data => setGenerationResult(data),
    onError: () => setGenerationResult({ ok: false, message: t("تعذر تنفيذ اختبار التوليد. تحقق من الإعدادات ثم أعد المحاولة."), modelReported: null }),
  });
  const isAiProvider = (AI_PROVIDER_IDS as readonly string[]).includes(svc.id);
  const selectedRoute = routing[testTask];
  const configuredModel = selectedRoute.provider === svc.id ? selectedRoute.modelId : selectedRoute.fallbackProvider === svc.id ? selectedRoute.fallbackModelId : "";
  const total = svc.steps.length;
  const done = current >= total - 1 && !!saved?.verifiedName;
  const statusText = svc.manualGuide ? t("مرشد يدوي — غير مربوط") : saved?.verifiedName ? t("مربوط ويعمل") : current > 0 || saved?.hasSecret ? t("بانتظار خطوتك") : t("غير مربوط");
  const s = svc.steps[Math.min(current, total - 1)];
  const go = (n: number) => { setStep(n); setStepMut.mutate({ service: svc.id, step: n }); };
  return (
    <article className="panel" style={{ padding: 18, marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <h3 style={{ margin: 0 }}>{svc.title}</h3>
        <Badge tone={saved?.verifiedName ? "green" : current > 0 && !svc.manualGuide ? "amber" : "gray"}>{statusText}{saved?.verifiedName ? `: ${saved.verifiedName}` : ""}</Badge>
      </div>
      {svc.note && <p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{svc.note}</p>}
      <p style={{ fontSize: 12 }}>{t("الخطوة")} {Math.min(current + 1, total)} {t("من")} {total}</p>
      <div style={{ height: 6, background: "var(--muted)", borderRadius: 99, overflow: "hidden", marginBottom: 12 }}>
        <div style={{ height: "100%", width: `${((current + 1) / total) * 100}%`, background: "var(--green)" }} />
      </div>
      <p style={{ fontWeight: 600 }}>{s.label}</p>
      <p style={{ fontSize: 13 }}>{s.hint}</p>
      {s.url && s.url.startsWith("http") && (
        <a className="btn primary" href={s.url} target="_blank" rel="noreferrer" style={{ display: "inline-flex", marginBottom: 10 }}>
          <ExternalLink size={16} /> {s.cta}
        </a>
      )}
      {s.url && s.url.startsWith("/") && (
        <button className="btn primary" style={{ marginBottom: 10 }} onClick={() => p.navigate(s.url)}><Play size={16} /> {s.cta}</button>
      )}
      {(s.paste || svc.needsKey) && (
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          <label style={{ fontSize: 12 }}>{t("الصق المفتاح هنا (يُحفظ مشفّرًا ولا يظهر أبدًا)")}
            <input className="field" type="password" dir="ltr" autoComplete="off" placeholder={saved?.hasSecret ? t("مفتاح محفوظ مشفّرًا — الصق جديدًا للاستبدال") : "••••••••"} value={secret} onChange={e => setSecret(e.target.value)} />
          </label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn small" disabled={checkMut.isPending || (secret.trim().length < 8 && !saved?.hasSecret)} onClick={async () => {
              if (secret.trim().length >= 8) await saveMut.mutateAsync({ service: svc.id, secret: secret.trim() });
              setSecret("");
              checkMut.mutate({ service: svc.id });
            }}><KeyRound size={14} /> {t("حفظ وفحص")}</button>
            {saved?.hasSecret && <Badge tone="green">{t("مفتاح محفوظ مشفّرًا")}</Badge>}
          </div>
          {result && <p style={{ fontSize: 12 }}>{checkMut.isPending ? <Loader2 size={14} /> : null} {result}</p>}
        </div>
      )}
      {isAiProvider && (
        <div style={{ display: "grid", gap: 8, marginTop: 12, padding: 12, border: "1px solid var(--border)", borderRadius: 10 }}>
          <label style={{ fontSize: 12 }}>{t("اختر المهمة التي تريد اختبارها")}
            <select className="field" value={testTask} onChange={e => { setTestTask(e.target.value as AiTaskId); setGenerationResult(null); }}>
              {AI_TASK_IDS.map(task => <option key={task} value={task}>{t(AI_TASK_LABELS[task])}</option>)}
            </select>
          </label>
          <p style={{ margin: 0, fontSize: 12 }}>{t("الموديل المرتبط بهذه المهمة: {0}", [configuredModel || t("غير محدد")])}</p>
          <p style={{ margin: 0, fontSize: 12, color: "var(--amber)" }}>{t("سيُرسل اختبار توليد قصير واحد بعد تأكيدك؛ قد يستهلك قدرًا بسيطًا من رصيد المزود. لا إعادة محاولة تلقائية ولا نحتفظ بالنص المُولّد.")}</p>
          <button className="btn small" disabled={generationMut.isPending || !saved?.hasSecret} onClick={() => {
            const confirmed = window.confirm(t("سيُرسل طلب توليد قصير واحد إلى {0} للمهمة {1} باستخدام الموديل {2}. قد يستهلك قدرًا بسيطًا من رصيد المزود. لن نعيد الطلب تلقائيًا أو نحفظ النص. هل تريد المتابعة؟", [svc.title, t(AI_TASK_LABELS[testTask]), configuredModel || t("غير محدد")]));
            if (!confirmed) return;
            setGenerationResult(null);
            generationMut.mutate({ service: svc.id as AiProviderId, task: testTask });
          }}><Sparkles size={14} /> {generationMut.isPending ? t("جارٍ اختبار توليد صغير…") : t("اختبار توليد صغير")}</button>
          {generationResult && (
            <div role="status" aria-live="polite" style={{ fontSize: 12 }}>
              <p style={{ margin: 0 }}>{tSystem(generationResult.message)}</p>
              {generationResult.ok && generationResult.modelReported
                ? <p style={{ margin: "5px 0 0" }}>{t("اسم الموديل كما أبلغ به رد المزود: {0}", [generationResult.modelReported])}</p>
                : generationResult.ok
                  ? <p style={{ margin: "5px 0 0" }}>{t("لم يتضمن رد المزود اسم موديل؛ لم نخمنه.")}</p>
                  : null}
            </div>
          )}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        {current < total - 1 && (
          <button className="btn primary" disabled={setStepMut.isPending} onClick={() => go(current + 1)}>
            {t("تم، الخطوة التالية")} <ArrowLeft size={15} />
          </button>
        )}
        {current === total - 1 && !done && svc.needsKey && <MicroNote>{t("اضغط «حفظ وفحص» بالأعلى. النجاح يعني الربط فقط، والنشر يبقى بموافقتك دائمًا.")}</MicroNote>}
        {done && <MicroNote>{t("هذا الربط مفعّل ويعمل. النشر يبقى بموافقتك الصريحة، فعل أحمر دائمًا.")}</MicroNote>}
        {current > 0 && <button className="btn small" onClick={() => go(Math.max(0, current - 1))}>{t("الخطوة السابقة")}</button>}
      </div>
      {svc.id === "video-tool" && <p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{t("حدود Pika المجانية تتغير وقد تظهر علامة مائية. سجّل ما تراه بنفسك في سجل الأدوات المجانية داخل خط الإنتاج، ولا تعتمد حدًا لم تتحقق منه.")}</p>}
    </article>
  );
}

export function ConnectCenter(p: Props) {
  return (
    <div>
      <PageHeading label="الربط" title="مركز الربط والتفعيل" detail="خطوة واحدة في كل مرة. أنت تسجّل دخولك وتضغط وتلصق المفتاح، وTarezo يفحص فعليًا ويقول النتيجة. الربط لا يعني النشر التلقائي أبدًا." />
      {SERVICES.map(svc => <ServiceCard key={svc.id} svc={svc} p={p} />)}
    </div>
  );
}
