import { t } from "@/lib/i18n";
import { useState } from "react";
import type { Workspace } from "@shared/tarezo";
import { ensurePipData, PIP_CHARACTER_BLOCK, PIP_NEGATIVE_PROMPT, type PipEpisode, type PipEpisodeStatus } from "@shared/pippost";
import { Copy, Download, Upload, Plus, Check, Sparkles } from "lucide-react";
import { Badge, Empty, MicroNote } from "./UI";
import { PageHeading } from "./WorkViews";
import type { Execute } from "./types";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type Props = { data: Workspace; navigate: (path: string) => void; execute: Execute; pending: boolean; onCreate: (kind: "project" | "workflow" | "draft") => void; onApproval: (a: Workspace["approvals"][number]) => void; onProject: (p: Workspace["projects"][number]) => void };
const statusLabel: Record<PipEpisodeStatus, string> = {
  planned: "مخططة", "prompts-ready": "برومبتات جاهزة", "awaiting-generation": "بانتظار التوليد",
  "scenes-uploaded": "مشاهد مرفوعة", "quality-check": "فحص جودة", "ready-to-publish": "جاهزة للنشر", published: "منشورة",
};
const statuses = Object.keys(statusLabel) as PipEpisodeStatus[];

function copyText(text: string) {
  navigator.clipboard?.writeText(text).then(() => toast.success(t("نُسخ بنجاح."))).catch(() => toast.error(t("تعذر النسخ.")));
}
function downloadRef(url?: string) {
  if (url) window.open(url, "_blank");
  else toast.error(t("الصورة المرجعية غير متاحة الآن."));
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function EpisodeCard({ ep, p, refUrl }: { ep: PipEpisode; p: Props; refUrl?: string }) {
  const [quality, setQuality] = useState(ep.quality);
  const [kids, setKids] = useState<"yes" | "no" | "">(ep.madeForKids);
  const [url, setUrl] = useState(ep.publishedUrl);
  const [views, setViews] = useState(String(ep.views));
  const uploadMut = trpc.pip.uploadScene.useMutation({
    onSuccess: () => toast.success(t("رُفع المشهد بنجاح.")),
    onError: (e: { message: string }) => toast.error(e.message),
  });
  const onFile = async (sceneId: string, file?: File) => {
    if (!file) return;
    if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type)) { toast.error(t("اختر ملف فيديو MP4 أو WebM أو MOV.")); return; }
    if (file.size > 20_000_000) { toast.error(t("حجم الملف يتجاوز 20 ميغابايت.")); return; }
    const dataBase64 = await fileToBase64(file);
    uploadMut.mutate({ episodeId: ep.id, sceneId, fileName: file.name, contentType: file.type as "video/mp4", dataBase64 });
  };
  const qItems: [keyof typeof quality, string][] = [
    ["colors", "ثبات ألوان Pip وBruno"], ["sock", "الجورب الأصفر الواحد في الرجل اليسرى فقط"],
    ["noText", "لا نص مشوّه"], ["noLimbs", "لا أطراف زائدة"], ["noWatermark", "لا علامة مائية"], ["aspect", "مقاس 9:16 صحيح"],
  ];
  return (
    <article className="panel" style={{ padding: 18, marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0 }}>{ep.number}. {ep.title}</h3>
          <p style={{ color: "var(--muted-foreground)", fontSize: 12 }}>{t("المستلم")}: {ep.recipient} · {t("الطرد")}: {ep.pkg} · {ep.season}</p>
          <p style={{ fontSize: 12 }}>{t("المشكلة")}: {ep.problem} · {t("محاولة أولى")}: {ep.attemptOne} · {t("محاولة ثانية")}: {ep.attemptTwo} · {t("حل Bruno")}: {ep.brunoSolution}</p>
        </div>
        <Badge tone={ep.status === "published" ? "green" : ep.status === "quality-check" ? "amber" : "gray"}>{statusLabel[ep.status]}</Badge>
      </div>
      <label style={{ fontSize: 12, display: "block", marginTop: 10 }}>{t("حالة الحلقة")}
        <select className="field" value={ep.status} disabled={p.pending} onChange={e => p.execute({ type: "pipSetStatus", episodeId: ep.id, status: e.target.value as PipEpisodeStatus } as never)}>
          {statuses.map(s => <option key={s} value={s}>{t(statusLabel[s])}</option>)}
        </select>
      </label>
      {ep.scenes.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <h4 style={{ margin: "0 0 8px" }}>{t("صندوق التوليد اليدوي")}</h4>
          {ep.scenes.map(s => (
            <div key={s.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <strong>{t("المشهد")} {s.order} ({s.timing})</strong>
                <Badge tone={s.uploaded ? "green" : "amber"}>{s.uploaded ? `${t("مرفوع")}: ${s.fileName ?? ""}` : t("بانتظار الرفع")}</Badge>
              </div>
              <p dir="ltr" style={{ textAlign: "left", fontSize: 12, whiteSpace: "pre-wrap" }}>{s.prompt}</p>
              <p dir="ltr" style={{ textAlign: "left", fontSize: 11, color: "var(--muted-foreground)" }}>Negative: {PIP_NEGATIVE_PROMPT}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn small" onClick={() => copyText(s.prompt)}><Copy size={14} /> {t("نسخ البرومبت")}</button>
                <button className="btn small" onClick={() => downloadRef(refUrl)}><Download size={14} /> {t("تحميل الصورة المرجعية")}</button>
                <label className="btn small" style={{ cursor: "pointer" }}><Upload size={14} /> {t("رفع فيديو المشهد")}
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" hidden disabled={uploadMut.isPending} onChange={e => onFile(s.id, e.target.files?.[0])} />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
      <div style={{ marginTop: 14 }}>
        <h4 style={{ margin: "0 0 8px" }}>{t("فحص الجودة")}</h4>
        {qItems.map(([key, label]) => (
          <label key={key} style={{ display: "flex", gap: 8, fontSize: 12, marginBottom: 4 }}>
            <input type="checkbox" checked={quality[key]} onChange={e => setQuality({ ...quality, [key]: e.target.checked })} /> {t(label)}
          </label>
        ))}
        <label style={{ display: "block", fontSize: 12, marginTop: 8 }}>{t("هل هذا المحتوى مصنوع للأطفال؟")}
          <select className="field" value={kids} onChange={e => setKids(e.target.value as "yes" | "no")}>
            <option value="">{t("اختر تصنيفًا")}</option>
            <option value="yes">{t("نعم، مصنوع للأطفال")}</option>
            <option value="no">{t("لا، ليس للأطفال")}</option>
          </select>
        </label>
        <button className="btn small primary" style={{ marginTop: 8 }} disabled={p.pending || !kids} onClick={() => p.execute({ type: "pipSaveQuality", episodeId: ep.id, quality, madeForKids: kids as "yes" | "no" } as never)}>
          <Check size={14} /> {t("حفظ فحص الجودة")}
        </button>
        {!kids && <p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{t("اختر تصنيف «مصنوع للأطفال» قبل الحفظ؛ لا يوجد اختيار افتراضي.")}</p>}
      </div>
      <div style={{ marginTop: 14 }}>
        <h4 style={{ margin: "0 0 8px" }}>{t("حزمة النشر اليدوية")}</h4>
        <p style={{ fontSize: 12 }}><strong>{t("العنوان")}:</strong> {ep.publishTitle}</p>
        <button className="btn small" onClick={() => copyText(ep.publishTitle)}><Copy size={14} /> {t("نسخ العنوان")}</button>
        <p style={{ fontSize: 12 }}><strong>{t("الوصف")}:</strong> {ep.description}</p>
        <button className="btn small" onClick={() => copyText(ep.description)}><Copy size={14} /> {t("نسخ الوصف")}</button>
        <p style={{ fontSize: 12 }}><strong>{t("الوسوم")}:</strong> {ep.tags.join(", ")}</p>
        <button className="btn small" onClick={() => copyText(ep.tags.join(", "))}><Copy size={14} /> {t("نسخ الوسوم")}</button>
        <p style={{ fontSize: 12 }}><strong>{t("التعليق المثبت")}:</strong> {ep.pinnedComment}</p>
        <button className="btn small" onClick={() => copyText(ep.pinnedComment)}><Copy size={14} /> {t("نسخ التعليق المثبت")}</button>
        <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
          <input className="field" dir="ltr" placeholder={t("رابط المنشور بعد النشر اليدوي")} value={url} onChange={e => setUrl(e.target.value)} />
          <input className="field" type="number" min={0} placeholder={t("المشاهدات الحقيقية يدويًا")} value={views} onChange={e => setViews(e.target.value)} />
          <button className="btn small" disabled={p.pending} onClick={() => p.execute({ type: "pipSavePublish", episodeId: ep.id, publishedUrl: url, views: Number(views) || 0 } as never)}>{t("حفظ رابط النشر والمشاهدات")}</button>
        </div>
        <p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{t("النشر يدوي منك داخل المنصة الرسمية. Tarezo لا ينشر ولا يملك حساباتك.")}</p>
      </div>
    </article>
  );
}

export function PipCharacters(p: Props) {
  const ref = trpc.pip.referenceUrl.useQuery(undefined, { retry: false });
  return (
    <div>
      <PageHeading label="Pip Post" title="شخصيات Pip Post" detail="Pip وBruno كما في الصورة المرجعية الرسمية، دون تغيير الألوان أو الإكسسوارات أبدًا." />
      <div className="panel" style={{ padding: 18, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{t("الصورة المرجعية الرسمية")}</h3>
        {ref.data?.url ? <img src={ref.data.url} alt="Pip and Bruno" style={{ width: "100%", maxWidth: 520, borderRadius: 12, display: "block" }} /> : <p>{t("الصورة المرجعية محفوظة في التخزين الخاص؛ ستظهر هنا بعد فتح الرابط الموقّع.")}</p>}
        <button className="btn small" style={{ marginTop: 10 }} onClick={() => downloadRef(ref.data?.url)}><Download size={14} /> {t("تحميل الصورة المرجعية")}</button>
      </div>
      <div className="panel" style={{ padding: 18, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Pip</h3>
        <p>قنفذ صغير مدوّر، بطن كريمي، شوك بني دافئ، عيون عسلية كبيرة، خدود وردية. علامات ممنوع تغييرها: كاب أخضر مزرق مقلوب، شنطة بريد صفراء، وجورب أصفر واحد في رجله اليسرى فقط. متحمس، يجري قبل أن يفكر. صوته: pip pip وضحكة صغيرة.</p>
        <h3>Bruno</h3>
        <p>كلب Great Dane رمادي ضخم، أذنان متدليتان، عيون نعسانة طيبة، منديل أحمر منقط. العقل الهادئ، يحل المشكلة بحركة واحدة بسيطة. صوته همهمة عميقة هادئة.</p>
        <h3>{t("العالم")}</h3>
        <p>نفس الشارع دائمًا: بلدة أمريكية صغيرة، بيوت خشبية ملونة، صندوق بريد أحمر، أشجار وحدائق. مواسم أمريكية: الهالوين، عيد الشكر، الكريسماس، 4 يوليو، أول يوم مدرسة.</p>
        <MicroNote>{t("القاعدة الذهبية: ممنوع تغيير الألوان أو الإكسسوارات أبدًا. المسموح فقط إكسسوار موسمي فوق الأساسي.")}</MicroNote>
      </div>
      <div className="panel" style={{ padding: 18 }}>
        <h3 style={{ marginTop: 0 }}>{t("بلوك البرومبت الثابت")}</h3>
        <p dir="ltr" style={{ textAlign: "left", whiteSpace: "pre-wrap", fontSize: 13 }}>{PIP_CHARACTER_BLOCK}</p>
        <button className="btn small" onClick={() => copyText(PIP_CHARACTER_BLOCK)}><Copy size={14} /> {t("نسخ بلوك البرومبت")}</button>
      </div>
    </div>
  );
}

export function PipProduction(p: Props) {
  const pip = ensurePipData(p.data.pipData);
  const ref = trpc.pip.referenceUrl.useQuery(undefined, { retry: false });
  const [tool, setTool] = useState({ name: "", freeLimit: "", watermark: "", referenceImage: "", url: "", verified: false });
  const saveTool = async () => {
    try {
      await p.execute({ type: "pipSaveTool", ...tool } as never);
      setTool({ name: "", freeLimit: "", watermark: "", referenceImage: "", url: "", verified: false });
    } catch {}
  };
  if (!pip.episodes.length) return <Empty title="لا حلقات بعد" detail="ستظهر حلقات Pip Post هنا بعد زرعها." icon={Sparkles} />;
  return (
    <div>
      <PageHeading label="Pip Post" title="خط إنتاج Pip Post" detail="Short عمودي 25 ثانية بأربع مشاهد. النشر يدوي منك داخل المنصة الرسمية." />
      <div style={{ marginBottom: 14 }}>
        <button className="btn primary" disabled={p.pending} onClick={() => p.execute({ type: "pipGenerateEpisode", seed: Date.now() % 100000 } as never)}>
          <Plus size={15} /> {t("مولد حلقة جديدة")}
        </button>
        <p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{t("يختار مستلمًا وطردًا ومشكلة جديدة دون تكرار سابقين، ويجهّز المشاهد والعنوان والوصف.")}</p>
      </div>
      {pip.episodes.map(ep => <EpisodeCard key={ep.id} ep={ep} p={p} refUrl={ref.data?.url} />)}
      <div className="panel" style={{ padding: 18, marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>{t("سجل الأدوات المجانية")}</h3>
        {pip.tools.length === 0 ? <p>{t("لا أدوات مسجلة بعد. أضف أداة مجانية استعملتها وحدّد بدقة ما تحققت منه.")}</p> : pip.tools.map(tl => (
          <div key={tl.id} style={{ borderBottom: "1px solid var(--border)", padding: "8px 0", fontSize: 12 }}>
            <strong>{tl.name}</strong> — {t("الحد المجاني")}: {tl.freeLimit || "—"} · {t("العلامة المائية")}: {tl.watermark || "—"} · Reference Image: {tl.referenceImage || "—"} · {tl.verified ? t("متحقق منه") : t("غير متحقق منه")} {tl.url && <a href={tl.url} target="_blank" rel="noreferrer">↗</a>}
          </div>
        ))}
        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          <input className="field" placeholder={t("اسم الأداة")} value={tool.name} onChange={e => setTool({ ...tool, name: e.target.value })} />
          <input className="field" placeholder={t("الحد المجاني")} value={tool.freeLimit} onChange={e => setTool({ ...tool, freeLimit: e.target.value })} />
          <input className="field" placeholder={t("العلامة المائية")} value={tool.watermark} onChange={e => setTool({ ...tool, watermark: e.target.value })} />
          <input className="field" placeholder="Reference Image: نعم / لا / غير معروف" value={tool.referenceImage} onChange={e => setTool({ ...tool, referenceImage: e.target.value })} />
          <input className="field" dir="ltr" placeholder="https://…" value={tool.url} onChange={e => setTool({ ...tool, url: e.target.value })} />
          <label style={{ fontSize: 12 }}><input type="checkbox" checked={tool.verified} onChange={e => setTool({ ...tool, verified: e.target.checked })} /> {t("تحققت من هذه المعلومات بنفسي")}</label>
          <button className="btn small primary" disabled={p.pending || !tool.name.trim()} onClick={() => void saveTool()}>{t("حفظ الأداة")}</button>
        </div>
      </div>
    </div>
  );
}
