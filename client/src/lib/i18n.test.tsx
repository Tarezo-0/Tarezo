import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { initialWorkspace } from "@shared/tarezo";
import { t, tSystem, getLocale, setLocale, dateLocale } from "./i18n";
import {
  Dashboard,
  Projects,
  Workflows,
  Approvals,
  Library,
} from "@/components/tarezo/WorkViews";
import {
  Agents,
  Integrations,
  Revenue,
  Security,
  Settings,
  Planner,
} from "@/components/tarezo/AdminViews";
import WorkflowCanvas from "@/components/tarezo/WorkflowCanvas";
import { Timing } from "@/components/tarezo/TimingViews";

const arabic = /[\u0600-\u06ff]/;
const props = () => ({
  data: initialWorkspace(),
  navigate: vi.fn(),
  execute: vi.fn(async () => {}),
  pending: false,
  onCreate: vi.fn(),
  onApproval: vi.fn(),
  onProject: vi.fn(),
  twoFactorEnabled: false,
  onTwoFactor: vi.fn(),
  onExport: vi.fn(),
});
afterEach(() => {
  vi.unstubAllGlobals();
  setLocale("ar");
});

function visibleText(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&[^;]+;/g, " ");
}

describe("public UI locale", () => {
  it("keeps Arabic as the default and original fallback", () => {
    expect(getLocale()).toBe("ar");
    expect(t("نظرة عامة")).toBe("نظرة عامة");
  });
  it("translates navigation and unknown text remains unchanged", () => {
    setLocale("en");
    expect(t("نظرة عامة")).toBe("Overview");
    expect(t("نص المستخدم الخاص غير الموجود في القاموس")).toBe(
      "نص المستخدم الخاص غير الموجود في القاموس"
    );
    expect(t("__proto__")).toBe("__proto__");
  });
  it("translates generation credit warnings and server-reported model results", () => {
    setLocale("en");
    expect(t("سيُرسل اختبار توليد قصير واحد بعد تأكيدك؛ قد يستهلك قدرًا بسيطًا من رصيد المزود. لا إعادة محاولة تلقائية ولا نحتفظ بالنص المُولّد."))
      .toContain("small amount of provider credits");
    expect(t("سيُرسل طلب توليد قصير واحد إلى {0} للمهمة {1} باستخدام الموديل {2}. قد يستهلك قدرًا بسيطًا من رصيد المزود. لن نعيد الطلب تلقائيًا أو نحفظ النص. هل تريد المتابعة؟", ["Groq", "Quick tasks", "model-x"]))
      .toContain("Continue?");
    expect(tSystem("نجح اختبار التوليد الصغير مع Groq. لم نحتفظ بالنص المُولّد."))
      .toBe("The small generation test succeeded with Groq. Generated text was not retained.");
  });
  it("interpolates count templates in either language", () => {
    expect(t("{0} خطوات", [4])).toBe("4 خطوات");
    setLocale("en");
    expect(t("{0} خطوات", [4])).toContain("4");
    expect(t("تعديل {0}", ["My workflow"])).toBe("Edit My workflow");
    expect(t("unknown {name}", { name: "Owner" })).toBe("unknown Owner");
  });
  it("changes html language and direction synchronously", () => {
    const element = { lang: "", dir: "" };
    vi.stubGlobal("document", { documentElement: element });
    setLocale("en");
    expect(element).toEqual({ lang: "en", dir: "ltr" });
    expect(dateLocale()).toBe("en-US");
    setLocale("ar");
    expect(element).toEqual({ lang: "ar", dir: "rtl" });
    expect(dateLocale()).toBe("ar");
  });
  it("translates only known system templates without modifying owner briefs", () => {
    setLocale("en");
    expect(tSystem("فحص داخلي: My custom workflow")).toBe(
      "Internal check: My custom workflow"
    );
    expect(tSystem("موجز المالك: مسودة محتوى")).toBe(
      "Owner brief: مسودة محتوى"
    );
    expect(t("فحص داخلي: My custom workflow")).toBe(
      "فحص داخلي: My custom workflow"
    );
    expect(tSystem("unknown user text")).toBe("unknown user text");
  });
  it("translates structured validation messages", () => {
    setLocale("en");
    const message = JSON.stringify([
      {
        code: "custom",
        message: "الرمز غير صالح أو استُخدم سابقًا؛ استخدم رمزًا جديدًا",
      },
    ]);
    expect(arabic.test(tSystem(message))).toBe(false);
  });
});

describe("English static workspace interfaces", () => {
  const views = {
    Dashboard,
    Projects,
    Workflows,
    Approvals,
    Library,
    Agents,
    Integrations,
    Revenue,
    Security,
    Settings,
    Planner,
    Timing,
  };
  for (const [name, Component] of Object.entries(views)) {
    it(`${name} translates visible copy and leaves the workspace unchanged`, () => {
      const p = props();
      const before = JSON.stringify(p.data);
      setLocale("en");
      const html = renderToStaticMarkup(createElement(Component as any, p));
      expect(visibleText(html)).not.toMatch(arabic);
      expect(JSON.stringify(p.data)).toBe(before);
      expect(p.execute).not.toHaveBeenCalled();
    });
  }
  it("translates workflow editor values without saving translated data", () => {
    const workflow = initialWorkspace().workflows[0];
    const before = JSON.stringify(workflow);
    const onSave = vi.fn();
    setLocale("en");
    const html = renderToStaticMarkup(
      createElement(WorkflowCanvas, { workflow, onSave })
    );
    expect(visibleText(html)).not.toMatch(arabic);
    expect(html).toContain('value="From idea to motivational content"');
    expect(JSON.stringify(workflow)).toBe(before);
    expect(onSave).not.toHaveBeenCalled();
  });
  it("returns child navigation and assistant content to Arabic on the next render", () => {
    setLocale("en");
    const english = visibleText(
      renderToStaticMarkup(createElement(Planner, props()))
    );
    setLocale("ar");
    const original = visibleText(
      renderToStaticMarkup(createElement(Planner, props()))
    );
    expect(english).not.toMatch(arabic);
    expect(original).toContain("أنا مساعد التخطيط في Tarezo");
  });
  it("preserves user-authored project titles and descriptions in the English UI", () => {
    const p = props();
    p.data.projects = [
      {
        ...p.data.projects[0],
        sample: false,
        title: "مشروعي الشخصي عن السفر",
        description: "وصف خاص كتبته بنفسي",
      },
    ];
    setLocale("en");
    const text = visibleText(renderToStaticMarkup(createElement(Projects, p)));
    expect(text).toContain(p.data.projects[0].title);
    expect(text).toContain(p.data.projects[0].description);
  });
});
