import { t, tSystem, dateLocale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { Workspace } from "@shared/tarezo";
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
} from "lucide-react";
import { Badge, IconBox, Empty, Modal, MicroNote, SectionHead } from "./UI";
import { PageHeading } from "./WorkViews";
import type { Execute } from "./types";

type Props = {
  data: Workspace;
  navigate: (path: string) => void;
  execute: Execute;
  pending: boolean;
};
export function Agents({ navigate }: Props) {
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
      <div className="service-grid">
        {services.map(s => (
          <article className="panel service-card" key={s.name}>
            <div className="service-top">
              <span
                className="service-letter"
                style={{ fontSize: s.letter.length > 1 ? 13 : 19 }}
              >
                {s.letter}
              </span>
              <Badge tone={s.name === "WhatsApp" ? "amber" : "gray"}>
                {t(s.state)}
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
            <button className="btn" onClick={() => setSelected(s)}>
              {t("متطلبات الربط")}
              <ArrowUpLeft size={14} />
            </button>
          </article>
        ))}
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
  useEffect(() => {
    setPhone(p.data.settings.ownerPhone);
    setBudget(String(p.data.settings.dailyBudget));
  }, [p.data.settings.ownerPhone, p.data.settings.dailyBudget]);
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
