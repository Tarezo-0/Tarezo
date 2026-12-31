import { t, tSystem } from "@/lib/i18n";
import { useEffect, useState } from "react";
import type { TimingEntry, TimingPlan, Workspace } from "@shared/tarezo";
import {
  CalendarClock,
  Check,
  Clock3,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Badge, Empty, IconBox, MicroNote, Modal } from "./UI";
import { PageHeading } from "./WorkViews";
import type { Execute } from "./types";

type Props = {
  data: Workspace;
  navigate: (path: string) => void;
  execute: Execute;
  pending: boolean;
  onCreate: (kind: "project" | "workflow" | "draft") => void;
  onApproval: (a: Workspace["approvals"][number]) => void;
  onProject: (p: Workspace["projects"][number]) => void;
};

const blankEntry = (index: number): TimingEntry => ({
  id: `entry-${Date.now()}-${index}`,
  day: "",
  market: "",
  marketTime: "19:00",
  moroccoTime: "00:00",
  contentType: "",
  sourceNote: "",
});

const nextMonday = () => {
  const now = new Date();
  const day = now.getDay();
  const add = day === 0 ? 1 : 8 - day;
  const date = new Date(now.getTime() + add * 86400000);
  return date.toISOString().slice(0, 10);
};

const planStatus = (status: TimingPlan["status"]) =>
  status === "pending"
    ? "بانتظار موافقتك"
    : status === "approved"
      ? "موافق عليه"
      : "غير موافق";

const seasons = [
  {
    name: "موسم دخول المدارس",
    ready: "جهّز الكتاب قبل 60 يومًا من ذروة الموسم",
    market: "أمريكا — إنجليزية",
    note: "الكتاب الحالي: نشر تجريبي مبكر فور الجاهزية، ثم تحسين قبل الذروة.",
  },
  {
    name: "رمضان",
    ready: "جهّز المحتوى قبل شهرين من رمضان",
    market: "السعودية والإمارات والمغرب — عربية",
    note: "توقيت فيديوهات بالساعة لهذه الأسواق، وليس لكتب KDP الورقية.",
  },
  {
    name: "الكريسماس والهدايا",
    ready: "جهّز قبل 60 يومًا من نهاية نوفمبر",
    market: "أمريكا وبريطانيا وألمانيا وفرنسا",
    note: "كتب إنجليزية وأوروبية حسب السوق واللغة.",
  },
  {
    name: "الصيف والعطلات",
    ready: "جهّز قبل شهرين من بدء العطلة",
    market: "أمريكا وأوروبا — حسب اللغة",
    note: "محتوى عائلي وتعليمي خفيف يناسب وقت الفراغ.",
  },
];

function PlanCard({ plan, p }: { plan: TimingPlan; p: Props }) {
  const [removed, setRemoved] = useState<string[]>([]);
  const pending = plan.status === "pending";
  const visible = plan.entries.filter(e => !removed.includes(e.id));
  const toggleRemove = (id: string) =>
    setRemoved(current =>
      current.includes(id) ? current.filter(x => x !== id) : [...current, id]
    );
  return (
    <article className="panel timing-plan">
      <div className="timing-plan-head">
        <div>
          <h2>{tSystem(plan.title)}</h2>
          <small>
            {t("أسبوع يبدأ {0}", [plan.weekStart])} ·{" "}
            {t("{0} عناصر", [plan.entries.length])} ·{" "}
            {t("الإصدار {0}", [plan.version])}
          </small>
        </div>
        <Badge tone={pending ? "amber" : plan.status === "approved" ? "green" : "gray"}>
          {t(planStatus(plan.status))}
        </Badge>
      </div>
      <div className="table-scroll">
        <table className="flow-table timing-table">
          <thead>
            <tr>
              <th>{t("اليوم")}</th>
              <th>{t("السوق")}</th>
              <th>{t("ساعة السوق")}</th>
              <th>{t("بتوقيت المغرب")}</th>
              <th>{t("نوع المحتوى")}</th>
              <th>{t("موثوقية التوقيت")}</th>
              {pending && <th>{t("حذف من الحزمة")}</th>}
            </tr>
          </thead>
          <tbody>
            {visible.map(entry => (
              <tr key={entry.id}>
                <td>{tSystem(entry.day)}</td>
                <td>{tSystem(entry.market)}</td>
                <td dir="ltr">{entry.marketTime}</td>
                <td dir="ltr">{entry.moroccoTime}</td>
                <td>{tSystem(entry.contentType)}</td>
                <td>{entry.sourceNote ? tSystem(entry.sourceNote) : t("تقديري للتجربة")}</td>
                {pending && (
                  <td>
                    <button
                      className="icon-button danger-text"
                      aria-label={t("حذف هذا العنصر من الحزمة")}
                      disabled={p.pending}
                      onClick={() => toggleRemove(entry.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pending ? (
        <>
          <MicroNote>
            {t(
              "قرار واحد على الحزمة كاملة: موافقة أو رفض أو حذف عناصر ثم الموافقة على المتبقي. لا جدولة خارجية من Tarezo؛ الجدولة تتم يدويًا بأدوات المنصات الرسمية."
            )}
          </MicroNote>
          <div className="timing-decisions">
            <button
              className="btn primary"
              disabled={p.pending || p.data.settings.emergencyStop || visible.length === 0}
              onClick={() =>
                p.execute({ type: "decideTimingPlan", id: plan.id, decision: "approved", removeEntryIds: removed })
              }
            >
              <Check size={16} /> {t("موافق على الحزمة")}
            </button>
            <button
              className="btn danger"
              disabled={p.pending}
              onClick={() =>
                p.execute({ type: "decideTimingPlan", id: plan.id, decision: "rejected", removeEntryIds: removed })
              }
            >
              <X size={16} /> {t("رفض الحزمة")}
            </button>
          </div>
        </>
      ) : (
        <MicroNote>
          {t(
            "قرار الحزمة مسجل داخليًا فقط. لم يُنشر أو يُجدوَل أي شيء خارجيًا من هذا التطبيق."
          )}
        </MicroNote>
      )}
    </article>
  );
}

export function Timing(p: Props) {
  const plans = p.data.timingPlans ?? [];
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [weekStart, setWeekStart] = useState(nextMonday());
  const [entries, setEntries] = useState<TimingEntry[]>([blankEntry(0)]);
  useEffect(() => {
    if (!open) return;
    setTitle(t("جدول أسبوعي — {0}", [weekStart]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, weekStart]);
  const update = (index: number, field: keyof TimingEntry, value: string) =>
    setEntries(current =>
      current.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry))
    );
  const addEntry = () => {
    if (entries.length >= 14) return;
    setEntries(current => [...current, blankEntry(current.length)]);
  };
  const valid =
    title.trim().length > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(weekStart) &&
    entries.length > 0 &&
    entries.every(
      e =>
        e.day.trim() &&
        e.market.trim() &&
        e.contentType.trim() &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(e.marketTime) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(e.moroccoTime)
    );
  const submit = async () => {
    if (!valid) return;
    await p.execute({
      type: "createTimingPlan",
      title: title.trim(),
      weekStart,
      entries: entries.map(e => ({
        ...e,
        day: e.day.trim(),
        market: e.market.trim(),
        contentType: e.contentType.trim(),
        sourceNote: e.sourceNote.trim(),
      })),
    });
    setOpen(false);
    setEntries([blankEntry(0)]);
  };
  return (
    <>
      <PageHeading
        label={t("التوقيت والنشر")}
        title={t("جدول أسبوعي واحد. قرار واحد.")}
        detail={t(
          "للفيديوهات التوقيت بالساعة لكل سوق مع ما يقابلها بتوقيت المغرب، وللكتب التوقيت بالموسم. الساعات التقديرية موسومة صراحة ولا تُخترع أرقام."
        )}
        action={t("جدول أسبوعي جديد")}
        onAction={() => setOpen(true)}
      />
      <div className="approval-notice">
        <CalendarClock size={23} />
        <div>
          <strong>{t("الموافقة على الدفعة الأسبوعية كاملة.")}</strong>
          <p>
            {t(
              "تحفظ الحزمة داخل Tarezo فقط. لا تُفتح حسابات ولا تُجدوَل منشورات تلقائيًا؛ أنت تنشر أو تجدول بنفسك من المنصات الرسمية."
            )}
          </p>
        </div>
        <Badge tone="amber">{t("بانتظار قرارك")}</Badge>
      </div>
      {plans.length ? (
        <div className="timing-plans">
          {plans.map(plan => (
            <PlanCard key={plan.id} plan={plan} p={p} />
          ))}
        </div>
      ) : (
        <div className="panel">
          <Empty
            title={t("لا يوجد جدول أسبوعي بعد.")}
            detail={t(
              "أنشئ حزمة أسبوعية واحدة بعناصر اليوم والسوق والساعتين ونوع المحتوى، ثم وافق عليها أو ارفضها أو احذف عناصر منها."
            )}
            icon={CalendarClock}
            action={t("إنشاء الجدول الأول")}
            onAction={() => setOpen(true)}
          />
        </div>
      )}
      <div className="section-spacer">
        <h2>{t("التقويم الموسمي للكتب على KDP")}</h2>
      </div>
      <section className="panel">
        <div className="table-scroll">
          <table className="flow-table">
            <thead>
              <tr>
                <th>{t("الموسم")}</th>
                <th>{t("متى يكون الكتاب جاهزًا")}</th>
                <th>{t("السوق واللغة")}</th>
                <th>{t("ملاحظة")}</th>
              </tr>
            </thead>
            <tbody>
              {seasons.map(season => (
                <tr key={season.name}>
                  <td>
                    <strong>{t(season.name)}</strong>
                  </td>
                  <td>{t(season.ready)}</td>
                  <td>{t(season.market)}</td>
                  <td>{t(season.note)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="locked-module">
        <IconBox icon={ShieldCheck} size={44} />
        <div>
          <h3>{t("قاعدة توقف الكتاب الحالي")}</h3>
          <p>
            {t(
              "أقل من 12 نسخة خلال 90 يومًا تعني عدم صنع كتاب عُسر ثانٍ. النشر التجريبي مبكر فور الجاهزية ثم التحسين قبل ذروة موسم المدارس."
            )}
          </p>
        </div>
        <Badge>{t("قانون المشروع")}</Badge>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("جدول أسبوعي جديد")}
        subtitle={t(
          "حزمة واحدة بانتظار قرارك. املأ اليوم والسوق والساعتين ونوع المحتوى لكل عنصر، ووسم ما هو تقديري في خانة الموثوقية."
        )}
        wide
      >
        <div className="form-stack">
          <label>
            {t("عنوان الجدول")}
            <input
              className="field"
              value={title}
              maxLength={160}
              onChange={e => setTitle(e.target.value)}
              placeholder={t("مثال: أسبوع إطلاق القناة الأولى")}
            />
          </label>
          <label>
            {t("بداية الأسبوع")}
            <input
              className="field"
              type="date"
              dir="ltr"
              value={weekStart}
              onChange={e => setWeekStart(e.target.value)}
            />
          </label>
          <div className="timing-entry-list">
            {entries.map((entry, index) => (
              <section className="timing-entry" key={entry.id}>
                <div className="book-editor-head">
                  <strong>{t("عنصر {0}", [index + 1])}</strong>
                  <button
                    type="button"
                    className="btn small"
                    disabled={entries.length <= 1}
                    onClick={() => setEntries(current => current.filter((_, i) => i !== index))}
                  >
                    <Trash2 size={14} /> {t("حذف")}
                  </button>
                </div>
                <div className="timing-entry-grid">
                  <label>
                    {t("اليوم")}
                    <input className="field" value={entry.day} maxLength={40} onChange={e => update(index, "day", e.target.value)} placeholder={t("مثال: الاثنين")} />
                  </label>
                  <label>
                    {t("السوق")}
                    <input className="field" value={entry.market} maxLength={80} onChange={e => update(index, "market", e.target.value)} placeholder={t("مثال: أمريكا")} />
                  </label>
                  <label>
                    {t("ساعة السوق")}
                    <input className="field" dir="ltr" type="time" value={entry.marketTime} onChange={e => update(index, "marketTime", e.target.value)} />
                  </label>
                  <label>
                    {t("بتوقيت المغرب")}
                    <input className="field" dir="ltr" type="time" value={entry.moroccoTime} onChange={e => update(index, "moroccoTime", e.target.value)} />
                  </label>
                </div>
                <label>
                  {t("نوع المحتوى")}
                  <input className="field" value={entry.contentType} maxLength={160} onChange={e => update(index, "contentType", e.target.value)} placeholder={t("مثال: فيديو تحفيزي قصير")} />
                </label>
                <label>
                  {t("موثوقية التوقيت")}
                  <input className="field" value={entry.sourceNote} maxLength={500} onChange={e => update(index, "sourceNote", e.target.value)} placeholder={t("مثال: تقديري للتجربة — يُقاس بعد النشر")} />
                </label>
              </section>
            ))}
          </div>
          <button type="button" className="btn" disabled={entries.length >= 14} onClick={addEntry}>
            <Plus size={15} /> {t("إضافة عنصر")}
          </button>
          <MicroNote>
            {t("الجدول المقترح يُحفظ بحالة بانتظار موافقتك. لا جدولة ولا نشر خارجي من هذه الصفحة.")}
          </MicroNote>
        </div>
        <div className="modal-footer">
          <button className="btn" onClick={() => setOpen(false)}>
            {t("إلغاء")}
          </button>
          <button className="btn primary" disabled={!valid || p.pending} onClick={() => void submit()}>
            <Clock3 size={15} /> {t("حفظ بانتظار القرار")}
          </button>
        </div>
      </Modal>
    </>
  );
}
