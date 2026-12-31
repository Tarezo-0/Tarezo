export const PIP_CHARACTER_BLOCK = "Pip, a tiny round baby hedgehog mail carrier, cream belly, warm brown spines, huge amber eyes, rosy cheeks, teal-green baseball cap worn backwards, mustard-yellow mail satchel, one yellow sock on his left foot. Bruno, a huge gentle gray Great Dane, floppy ears, sleepy kind eyes, red polka-dot bandana. Soft 3D animated film style, soft warm lighting, ultra detailed fur, vertical 9:16.";
export const PIP_NEGATIVE_PROMPT = "no text, no watermark, no extra limbs, no deformed hands, no scary, no humans";
export const PIP_REFERENCE_KEY = "private/IMG-20261229-WA1076_6ac68fff.jpg";

export type PipEpisodeStatus = "planned" | "prompts-ready" | "awaiting-generation" | "scenes-uploaded" | "quality-check" | "ready-to-publish" | "published";
export type PipScene = { id: string; order: number; timing: string; text: string; prompt: string; uploaded: boolean; fileName?: string };
export type PipEpisode = {
  id: string; number: number; title: string; recipient: string; pkg: string; problem: string;
  attemptOne: string; attemptTwo: string; brunoSolution: string; season: string;
  status: PipEpisodeStatus; scenes: PipScene[]; publishTitle: string; description: string;
  tags: string[]; pinnedComment: string; publishedUrl: string; views: number;
  quality: { colors: boolean; sock: boolean; noText: boolean; noLimbs: boolean; noWatermark: boolean; aspect: boolean };
  madeForKids: "" | "yes" | "no"; updatedAt: string;
};
export type PipTool = { id: string; name: string; freeLimit: string; watermark: string; referenceImage: string; url: string; verified: boolean };
export type PipData = { episodes: PipEpisode[]; tools: PipTool[] };

const q = { colors: false, sock: false, noText: false, noLimbs: false, noWatermark: false, aspect: false };
const scene = (n: number, timing: string, text: string): PipScene => ({ id: `scene-${n}`, order: n, timing, text, prompt: `${PIP_CHARACTER_BLOCK} ${text}`, uploaded: false });

function ep(number: number, title: string, recipient: string, pkg: string, problem: string, attemptOne: string, attemptTwo: string, brunoSolution: string, season: string, scenes: PipScene[], publishTitle: string, description: string, pinnedComment: string, tags: string[] = []): PipEpisode {
  return { id: `pip-ep-${number}`, number, title, recipient, pkg, problem, attemptOne, attemptTwo, brunoSolution, season, status: "planned", scenes, publishTitle, description, tags, pinnedComment, publishedUrl: "", views: 0, quality: { ...q }, madeForKids: "", updatedAt: "2026-12-29T00:00:00.000Z" };
}

export function seedPipEpisodes(): PipEpisode[] {
  const e1scenes = [
    scene(1, "0-4s", "In a colorful American small-town street, Pip struggles to push a giant pink birthday cake box three times bigger than him, his tiny feet slipping, determined funny face, Bruno watches sleepily. Camera low angle, slight push in."),
    scene(2, "4-10s", "Pip climbs on top of the giant cake box, it tips over, the lid opens and Pip falls face-first into pink frosting, only his teal cap and yellow sock visible wiggling. Bruno tilts his head. Comedy timing, close-up."),
    scene(3, "10-17s", "Bruno gently picks up the whole cake box with his mouth by its ribbon and carries it easily, Pip riding proudly on Bruno's head covered in pink frosting, waving like a king. Tracking shot along the street."),
    scene(4, "17-25s", "A big sad brown bear sitting alone at a picnic table, one small candle. Bruno sets the cake down, the bear's eyes fill with happy tears, he hugs tiny Pip gently. Pip looks at camera, points at the bear, then shrugs asking who is next. Warm golden light."),
  ];
  return [
    ep(1, "The Package Was Bigger Than Pip!", "دب بني حزين وحيد", "كيكة عيد ميلاد عملاقة", "الدب وحيد وحزين في عيد ميلاده", "Pip يدفع الصندوق العملاق فينزلق", "Pip يصعد فوق الصندوق فيسقط في الكريمة الوردية", "Bruno يحمل الصندوق بفمه من الشريط بسهولة", "عيد ميلاد", e1scenes, "The Package Was Bigger Than Pip!", "Pip delivers a birthday cake to someone who really needed it. Who should get the next package?", "Who gets the next package? A grumpy cat or a sleepy owl?", ["Pip Post", "kids cartoon", "funny delivery", "hedgehog"]),
    ep(2, "He Couldn't See His Own Mail", "تمساح", "نظارة ضخمة", "لا يرى طريده ويصطدم بكل شيء", "Pip يرشد التمساح بالصراخ فيصطدم بشجرة", "Pip يضع لافتات فيصطدم بها أيضًا", "Bruno يضع النظارة على أنف التمساح بلطف", "عام", [], "He Couldn't See His Own Mail", "The alligator kept bumping into everything. Who gets the next package?", "Who gets the next package?", []),
    ep(3, "A Blanket for the Big Bad Wolf", "ذئب", "بطانية صغيرة جدًا", "يرتجف من البرد وبطانيته أصغر منه", "Pip يسحب البطانية فتنزلق", "Pip يغطي ذيل الذئب فقط فتتمدد البطانية", "Bruno يجلب بطانية كبيرة من سيارة البريد", "شتاء", [], "A Blanket for the Big Bad Wolf", "The wolf was freezing. Who gets the next package?", "Who gets the next package?", []),
    ep(4, "The Grumpy Bear Got a Letter", "دب غضبان", "رسالة حب", "غضبان وحيد ولا أحد يكاتبه", "Pip يختبئ خلف الصندوق خوفًا", "Pip يسلّم الرسالة فيختبئ الدب ثم يبكي فرحًا", "Bruno يجلس بجانبه بهدوء حتى يهدأ", "عام", [], "The Grumpy Bear Got a Letter", "A letter changed the grumpy bear's day. Who gets the next package?", "Who gets the next package?", []),
    ep(5, "Pip vs. The Sprinkler", "سلحفاة", "وردة حمراء", "رشاشات الحديقة تحارب Pip في الطريق", "Pip يقفز فوق الرشاشات فيبتل", "Pip يستخدم مظلة فتطير بها الرياح", "Bruno يغطي الرشاشات بجسده الضخم", "صيف", [], "Pip vs. The Sprinkler", "The garden sprinklers fought back! Who gets the next package?", "Who gets the next package?", []),
    ep(6, "Too Heavy for a Tiny Postman", "فرس نهر", "بطيخة ضخمة", "البطيخة أثقل من Pip بكثير", "Pip يدحرجها فتعود عليه", "Pip يستعمل عربة صغيرة فتنكسر", "Bruno يحملها على رأسه بسهولة", "صيف", [], "Too Heavy for a Tiny Postman", "That watermelon was way too heavy. Who gets the next package?", "Who gets the next package?", []),
    ep(7, "The Cat Said NO", "قطة مغرورة", "سمكة لعبة", "ترفض الطرد بغرور", "Pip يترك الطرد فترميه القطة", "Pip يخفي الطرد خلف ظهره فتتبعه القطة", "Bruno يضع السمكة اللعبة أمامها فتلعب بها", "عام", [], "The Cat Said NO", "She said no to every package... almost. Who gets the next package?", "Who gets the next package?", []),
    ep(8, "Lost in the Snow", "بومة", "كاكاو ساخن", "عاصفة ثلج تضيع الطريق", "Pip يتبع آثار أقدامه فتختفي في الثلج", "Pip يصعد شجرة فيراه أبيض كالثلج", "Bruno يتبع رائحة الكاكاو ويصل للبومة", "شتاء", [], "Lost in the Snow", "Pip got lost in the snowstorm. Who gets the next package?", "Who gets the next package?", []),
    ep(9, "Bruno's Secret Package", "Bruno", "طرد سري", "Pip يخفي طرد Bruno ويحاول ألا يضحك", "Pip يخبئ الطرد خلف ظهره فيسقط", "Pip يلفه بورق هدايا فيتمزق", "Bruno يكتشفه بهدوء ويبتسم", "عام", [], "Bruno's Secret Package", "This time the package was for Bruno himself! Who gets the next package?", "Who gets the next package?", []),
    ep(10, "100 Packages, One Tiny Pip", "كل حيوانات البلدة", "100 طرد هدايا", "الاحتفال الكبير يربك Pip الصغير", "Pip يحاول حمل كل الطرود فيسقط", "Pip يرتبها في صف فتطول الصفوف", "Bruno يوزع الطرود على الجميع", "احتفال", [], "100 Packages, One Tiny Pip", "Every animal in town sent Pip a gift. Who gets the next package?", "Who gets the next package?", []),
  ];
}

const RECIPIENTS = ["أرنب خجول", "بومة عجوز", "ثعلب لطيف", "بطّة أم", "حمامة وحيدة", "فأر صغير", "ماعز عجوز", "دجاجة قلقة", "قنفذة جارة", "سلحفاة سبّاحة"];
const PACKAGES = ["قبعة شتوية كبيرة", "كتاب قصص مصور", "مظلة ملونة", "علبة ألوان خشبية", "بطانية دافئة", "لعبة موسيقية", "حذاء مطري", "سلة تفاح", "مصباح ليلي", "حقيبة مدرسية"];
const PROBLEMS = ["يحتاجها الليلة ولا يجدها", "فقد شيئه المفضل", "يخاف من الظلام وحده", "ينتظر ضيفًا مهمًا", "تبلّل في المطر", "يحتاجها للمدرسة غدًا", "بردان ولا يجد غطاء", "يريد مفاجأة لصديقه", "انكسرت لعبته القديمة", "يستعد لعيد قريب"];
const SEASONS = ["عام", "شتاء", "صيف", "خريف", "عيد ميلاد", "أول يوم مدرسة"];

function pick<T>(list: T[], used: Set<string>, key: (v: T) => string, fallback: number): T {
  for (let i = 0; i < list.length; i++) {
    const v = list[(fallback + i) % list.length];
    if (!used.has(key(v))) return v;
  }
  return list[fallback % list.length];
}

export function generateEpisode(existing: PipEpisode[], seed: number): PipEpisode {
  const usedR = new Set(existing.map(e => e.recipient));
  const usedP = new Set(existing.map(e => e.pkg));
  const recipient = pick(RECIPIENTS, usedR, v => v, seed);
  const pkg = pick(PACKAGES, usedP, v => v, seed + 3);
  const problem = PROBLEMS[(seed + existing.length) % PROBLEMS.length];
  const season = SEASONS[(seed + existing.length) % SEASONS.length];
  const title = `A Package for the ${recipient}`;
  const scenes = [
    scene(1, "0-5s", `In a colorful American small-town street, Pip struggles to carry a ${pkg} that is bigger than him, ${problem}, Bruno watches sleepily. Camera low angle, slight push in.`),
    scene(2, "5-12s", `Pip tries to deliver the ${pkg} and slips comically, ${problem} gets funnier, Bruno tilts his head. Comedy timing, close-up.`),
    scene(3, "12-20s", `Bruno gently helps deliver the ${pkg} with one simple calm move, Pip riding proudly. Tracking shot along the street.`),
    scene(4, "20-25s", `The recipient smiles with happy tears. Pip looks at camera, points at the recipient, then shrugs asking who is next. Warm golden light.`),
  ];
  return ep(existing.length + 1, title, recipient, pkg, problem, "Pip يحاول فيفشل بطريقة مضحكة", "Pip يحاول بطريقة أخرى فيفشل مجددًا", "Bruno يحل المشكلة بحركة بسيطة هادئة", season, scenes, title, `Pip delivers a ${pkg} to someone who really needed it. Who should get the next package?`, "Who gets the next package?", ["Pip Post", "kids cartoon"]);
}

export function ensurePipData(data?: PipData): PipData {
  if (data && Array.isArray(data.episodes)) return { episodes: data.episodes, tools: Array.isArray(data.tools) ? data.tools : [] };
  return { episodes: seedPipEpisodes(), tools: [] };
}
