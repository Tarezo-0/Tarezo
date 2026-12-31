export type Locale = "ar" | "en";
export type TranslationParams =
  readonly (string | number)[] | Record<string, string | number>;

// Only public, static interface copy belongs here. Unknown text is never translated.
const english: Record<string, string> = {
  "نظرة عامة": "Overview",
  المشاريع: "Projects",
  "سير العمل": "Workflows",
  الوكلاء: "Agents",
  "طلبات الموافقة": "Approval Requests",
  "مكتبة الإنتاج": "Production Library",
  "الإيرادات والنمو": "Revenue & Growth",
  "مساعد Tarezo": "Tarezo Assistant",
  التكاملات: "Integrations",
  "الأمان والمراقبة": "Security & Monitoring",
  الإعدادات: "Settings",
  "مسودة محتوى": "Content Draft",
  "حُفظ الطلب في مركز الموافقات. لم يُنفّذ بعد.":
    "Request saved to the approval center. It has not been executed yet.",
  "سُجلت الموافقة واكتمل الإجراء الداخلي فقط.":
    "Approval recorded; only the internal action has been completed.",
  "سُجل قرار عدم الموافقة.": "Rejection recorded.",
  "حُفظ التغيير بنجاح.": "Change saved successfully.",
  "تعذر تنفيذ الطلب.": "Could not execute the request.",
  "أُوقف التحقق بخطوتين.": "Two-step verification has been disabled.",
  "اكتمل التحقق بنجاح.": "Verification completed successfully.",
  "تعذر التحقق.": "Verification failed.",
  "نُزّلت نسخة بياناتك. احفظها في مكان خاص وآمن.":
    "Your data export has been downloaded. Save it somewhere private and secure.",
  "جارٍ التحقق من مساحة عملك…": "Verifying your workspace…",
  "مساحة خاصة. لك وحدك.": "A private space. Just for you.",
  "سجّل دخولك بحساب مالك المشروع للوصول إلى مشاريعك ووكلائك وقراراتك.":
    "Sign in with your project owner account to access your projects, agents, and decisions.",
  "تعذر بدء تسجيل الدخول. أعد تحميل المعاينة.":
    "Could not start sign-in. Reload the preview.",
  "دخول المالك": "Owner sign-in",
  "لا تسجيل عام · لا تنفيذ قبل الموافقة":
    "No public sign-up · No execution before approval",
  "جارٍ تحميل لوحة القيادة…": "Loading dashboard…",
  "خطوة أخيرة لحماية مساحتك.": "One last step to protect your workspace.",
  "أدخل الرمز الحالي من تطبيق المصادقة. لا يُحمّل أي مشروع قبل التحقق.":
    "Enter the current code from your authenticator app. No project will be loaded before verification.",
  "رمز التحقق بخطوتين": "Two-step verification code",
  "تحقق وادخل": "Verify and sign in",
  "تسجيل الخروج": "Sign out",
  "استعادة الوصول عند فقدان الهاتف تحتاج إجراء مالك آمن؛ لا يوجد تجاوز للرمز داخل الموقع.":
    "Recovering access if you lose your phone requires a secure owner procedure; there is no code bypass on the site.",
  "لا يمكن فتح مساحة العمل.": "Unable to open the workspace.",
  "تعذر تحميل البيانات. جرّب التحديث.":
    "Couldn’t load the data. Try refreshing.",
  "إعادة المحاولة": "Try again",
  مشروع: "Project",
  "سير عمل": "Workflow",
  صفحة: "Page",
  "مساحة العمل الخاصة": "Private workspace",
  "المالك فقط": "Owner only",
  "مركز القيادة": "Command Center",
  "مساحة العمل": "Workspace",
  "الإيقاف الطارئ مفعّل": "Emergency stop is active",
  "أنت صاحب القرار": "You’re in control",
  "كل إجراء تنفيذي يمر بموافقتك. لا نشر أو إنفاق تلقائي.":
    "Every execution action requires your approval. No automatic publishing or spending.",
  "مالك Tarezo": "Tarezo owner",
  "مساحة شخصية خاصة": "Private personal workspace",
  "فتح القائمة": "Open menu",
  "ابحث في مساحتك": "Search your workspace",
  "تبديل اللغة": "Switch language",
  عربي: "العربية",
  "معاينة جافة": "Dry run",
  "معاينة جافة — النتيجة المتوقعة": "Dry run — expected result",
  "حالة المسار المتوقعة": "Expected path status",
  "هذه معاينة على العقد الحالية قبل الحفظ. لا تحفظ شيئًا ولا تنفذ أي إجراء خارجي.":
    "This preview uses the current nodes before saving. It saves nothing and performs no external action.",
  "إعدادات العقدة (مفتاح = قيمة)": "Node settings (key = value)",
  "ربط بتكامل": "Bind to integration",
  "بدون ربط": "No binding",
  "مفعّلة في التنفيذ": "Enabled in execution",
  "إضافة مفتاح": "Add key",
  المفتاح: "Key",
  القيمة: "Value",
  معطلة: "Disabled",
  "عقدة النشر تبقى محظورة حتى يوجد تكامل مربوط فعليًا. لا مفاتيح تُحفظ هنا.":
    "The publish node stays blocked until a real integration is connected. No keys are stored here.",
  "إضافة خطوة…": "Add step…",
  نفذت: "Ran",
  "نفذت داخليًا": "Ran internally",
  "تحقق الشرط": "Condition met",
  "توقفت عند شرط": "Stopped at condition",
  محظورة: "Blocked",
  تخطيت: "Skipped",
  اكتملت: "Completed",
  "محظورة عند تكامل غير مربوط": "Blocked at unconnected integration",
  "سجل تنفيذات هذا المسار": "This path’s execution history",
  "كل تنفيذ داخلي مسجل هنا بخطواته وحالته. لا تنفيذ خارجي ولا نشر من هذا السجل.":
    "Every internal run is recorded here with its steps and status. No external execution or publishing from this history.",
  "لا تنفيذات بعد. اطلب تشغيلًا ثم وافق عليه لتسجيل أول تنفيذ داخلي.":
    "No runs yet. Request a run and approve it to record the first internal execution.",
  "آخر تنفيذ": "Last run",
  "حالة الاتصال": "Connection status",
  "مخطط للربط": "Planned",
  "محظور بانتظار مراجعة": "Blocked pending review",
  "محرك الأتمتة الداخلي في Tarezo ينفذ المسارات محليًا داخل الموقع فقط. لا مفاتيح API تُحفظ هنا أبدًا؛ الربط الخارجي الفعلي لاحقًا بأسرار خادم وتفويض منصة وبموافقة منفصلة لكل خدمة.":
    "Tarezo’s internal automation engine runs paths locally inside the site only. No API keys are ever stored here; real external connections later use server secrets, platform authorization, and a separate approval per service.",
  "شرط": "Condition",
  "ضبط حقول": "Set fields",
  "شرط المتابعة": "Continue condition",
  "يوقف المسار إن لم يتحقق الشرط": "Halts the path if the condition fails",
  "إعداد قيم داخلية للمسار": "Prepare internal path values",
  "تعليق داخلي للمالك": "Internal owner note",
  "بحث جديد": "New research",
  "خطوة وكيل": "Agent step",
  "نشر خارجي": "External publish",
  "اكتمل التنفيذ الداخلي": "Internal execution completed",
  "حُدّثت حالة تكامل": "Integration status updated",
  "فحص داخلي لتكامل": "Internal integration check",
  "اكتمل المسار داخليًا": "Path completed internally",
  "توقف المسار عند شرط": "Path stopped at a condition",
  "توقف المسار عند عقدة غير مربوطة": "Path stopped at an unconnected node",
  "تخطي بعد توقف المسار": "Skipped after the path stopped",
  "عقدة معطلة": "Node disabled",
  "تكامل غير مربوط؛ لم يُنفّذ أي إجراء خارجي":
    "Unconnected integration; no external action was performed",
  "الشرط تحقق": "Condition met",
  "الشرط لم يتحقق؛ توقف المسار": "Condition not met; path stopped",
  "نفذت داخليًا دون اتصال خارجي": "Ran internally with no external connection",
  "تبديل ألوان الواجهة": "Switch interface colors",
  "الإيقاف الطارئ مفعّل.": "Emergency stop is active.",
  "التشغيل والموافقات التنفيذية محظورة من الخادم.":
    "Execution and approvals are blocked by the server.",
  "رفع الإيقاف": "Disable emergency stop",
  "فكرتك الجديدة": "Your new idea",
  "أنشئ سير عمل": "Create a workflow",
  "اطلب مسودة لمشروعك": "Request a project draft",
  "سيُحفظ طلب للمراجعة أولًا. لا يُنشأ القالب الداخلي حتى توافق عليه.":
    "A request will be saved for review first. The internal template won’t be created until you approve it.",
  "ابدأ بالتخطيط. لا تفعيل لوكيل أو نشر خارجي عند الإنشاء.":
    "Start with planning. No agent activation or external publishing during creation.",
  "اسم المشروع": "Project name",
  "اسم سير العمل": "Workflow name",
  "اسم واضح لفكرتك…": "A clear name for your idea…",
  المجال: "Field",
  "موجز المشروع": "Project brief",
  "الفكرة، الجمهور، والهدف…": "The idea, audience, and goal…",
  المشروع: "Project",
  "نوع المسودة": "Draft type",
  "خطة كتاب": "Book plan",
  "قصة أطفال": "Children’s story",
  "تصميم ملابس": "Clothing design",
  موجزك: "Your brief",
  "ما الفكرة التي تريد تنظيمها؟": "What idea would you like to organize?",
  "المخرج قالب تحريري ثابت للمراجعة، وليس محتوى مولدًا بالذكاء الاصطناعي. التكلفة الخارجية: صفر.":
    "The output is a fixed editorial template for review, not AI-generated content. External cost: zero.",
  إلغاء: "Cancel",
  "إرسال للمراجعة": "Submit for review",
  إنشاء: "Create",
  "القرار في يدك": "The decision is yours",
  "راجع هذا الطلب بالتفصيل. هذه النسخة تنفّذ إجراءات داخلية محدودة فقط.":
    "Review this request in detail. This version performs only limited internal actions.",
  "بانتظار قرارك": "Awaiting your decision",
  "موافق عليه": "Approved",
  "غير موافق": "Rejected",
  "إصدار قديم": "Older version",
  "ماذا سيحدث؟": "What will happen?",
  "فحص بنية المسار فقط": "Check the path structure only",
  "إنشاء قالب تحريري داخلي": "Create an internal editorial template",
  "التكلفة الخارجية": "External cost",
  "النشر والإنفاق": "Publishing and spending",
  "غير متصلين": "Not connected",
  "إصدار المسار": "Path version",
  "البديل هو الرفض أو تعديل الفكرة أولًا. القوالب تحتاج كتابة وتدقيقًا بشريًا قبل بيعها، ولا يوجد ربح مضمون.":
    "The alternative is to reject it or revise the idea first. Templates need human writing and proofreading before they can be sold, and no profit is guaranteed.",
  موافق: "Approve",
  إغلاق: "Close",
  "عرض المكتبة": "View library",
  "مشروع في مرحلة التخطيط. لم يبدأ إنتاج أو نشر خارجي.":
    "A project in the planning stage. No production or external publishing has started.",
  "هذا مشروع توضيحي يمكنك استخدام فكرته كنقطة بداية.":
    "This is a sample project whose idea you can use as a starting point.",
  "يمكنك طلب قالب مسودة لهذا المشروع ثم مراجعته قبل الإنتاج.":
    "You can request a draft template for this project, then review it before production.",
  "طلب مسودة": "Request a draft",
  "المشاريع وسير العمل وصفحات لوحة التحكم.":
    "Projects, workflows, and dashboard pages.",
  "كلمة البحث": "Search term",
  "اسم المشروع أو المسار…": "Project or path name…",
  "لا نتائج مطابقة.": "No matching results.",
  "التحقق بخطوتين": "Two-step verification",
  "استخدم تطبيق مصادقة يدعم رموز TOTP. الإعداد لا يتفعل إلا بعد إدخال رمز صحيح.":
    "Use an authenticator app that supports TOTP codes. Setup is activated only after you enter a valid code.",
  "التحقق مفعّل حاليًا. لإيقافه، أدخل الرمز الصحيح من التطبيق. يؤدي الإيقاف إلى إزالة طبقة المصادقة الثانية.":
    "Verification is currently enabled. To turn it off, enter the correct code from the app. Turning it off removes the second layer of authentication.",
  "رمز المصادقة": "Authentication code",
  "إيقاف التحقق بخطوتين": "Turn off two-step verification",
  "احتفظ بحساب المصادقة في مكان آمن. لا رموز استرداد أو تجاوز داخل الموقع في هذه النسخة. فقدان التطبيق يحتاج استعادة آمنة من جهة المالك.":
    "Keep your authenticator account in a safe place. This version has no recovery or bypass codes within the site. If you lose access to the app, secure recovery must be handled by the owner.",
  "بدء الإعداد": "Start setup",
  "أضف حسابًا جديدًا في تطبيق المصادقة، واختر الإدخال اليدوي. اسم الحساب Tarezo، والنوع «مبني على الوقت».":
    "Add a new account in your authenticator app and choose manual entry. Account name: Tarezo; type: “time-based.”",
  "هذا مفتاح إعداد سري. لا تشاركه ولا ترسله إلى أي خدمة خارجية.":
    "This is a secret setup key. Do not share it or send it to any external service.",
  "الرمز الحالي": "Current code",
  "تأكيد وتفعيل": "Confirm and enable",
  "راجع المعلومات قبل الحفظ.": "Review the information before saving.",
  "عرض التفاصيل": "Show details",
  مشغّل: "Trigger",
  بحث: "Search",
  "وكيل AI": "AI agent",
  "موافقة بشرية": "Human approval",
  "تكامل خارجي": "External integration",
  "خطوة جديدة": "New step",
  "حدد وظيفة هذه الخطوة": "Select this step’s function",
  "اسم المسار": "Workflow name",
  الإصدار: "Version",
  "إضافة خطوة": "Add step",
  حفظ: "Save",
  "طلب تشغيل": "Request run",
  "الفكرة تبدأ هنا": "The idea starts here",
  "اسحب العقد لإعادة ترتيبها": "Drag nodes to reorder them",
  "مسار خطي · موافقة إلزامية": "Linear path · approval required",
  "تعديل {0}": "Edit {0}",
  "لا تنفيذ خارجي قبل الموافقة والربط":
    "No external execution before approval and connection",
  تصغير: "Zoom out",
  تكبير: "Zoom in",
  "إعادة ضبط التكبير": "Reset zoom",
  "إعدادات الخطوة": "Step settings",
  "إغلاق الإعدادات": "Close settings",
  الاسم: "Name",
  "نوع الخطوة": "Step type",
  الوصف: "Description",
  "خطوة النشر تخطيطية حتى ربط خدمة خارجية. لا تمنح هذه الإعدادات أي صلاحيات.":
    "The publishing step is for planning only until an external service is connected. These settings do not grant any permissions.",
  تقديم: "Move forward",
  تأخير: "Move back",
  حذف: "Delete",
  الحالة: "Status",
  "التشغيلات الداخلية": "Internal runs",
  التحكم: "Control",
  خطوات: "steps",
  "جاهز للمراجعة": "Ready for review",
  مسودة: "Draft",
  "دون نشر خارجي": "No external publishing",
  "طلب تشغيل {0}": "Run request {0}",
  "إرسال طلب موافقة": "Send approval request",
  "تحرير {0}": "Edit {0}",
  "أفكارك في مكان واحد": "Your ideas in one place",
  "من الفكرة إلى التنفيذ": "From idea to execution",
  "بانتظار موافقتك": "Awaiting your approval",
  "القرار الأخير لك دائمًا": "The final decision is always yours",
  "الإيرادات المسجلة": "Recorded revenue",
  "لم يُربط مصدر مالي بعد": "No revenue source connected yet",
  "مساحة عملك الخاصة": "Your private workspace",
  "أفكارك تعمل.": "Your ideas are in motion.",
  "وأنت تقود.": "And you’re in the lead.",
  "راقب مشاريعك، نظّم وكلاءك، وحوّل كل فكرة إلى مسار واضح.":
    "Monitor your projects, organize your agents, and turn every idea into a clear workflow.",
  "إنشاء سير عمل": "Create a workflow",
  "أتمتة ذكية، تحت سيطرتك.": "Smart automation, under your control.",
  "لا خطوة تنفيذية دون موافقتك. ربط واتساب والمنصات الخارجية هو خطوتك التالية.":
    "No execution without your approval. Connecting WhatsApp and external platforms is your next step.",
  "إعداد التكاملات": "Set up integrations",
  "من الفكرة إلى مسار عمل": "From idea to workflow",
  "نظرة على أول سير عمل في مساحتك":
    "A look at the first workflow in your workspace",
  "فتح المحرر": "Open editor",
  "تخصيص المسار": "Customize workflow",
  "مسارات إنتاجك، من البداية إلى المراجعة":
    "Your production workflows, from start to review",
  "عرض الكل": "View all",
  "طلبات تحتاج مراجعتك": "Requests that need your review",
  "لا تنفيذ قبل الموافقة": "No execution before approval",
  "قالب تحريري داخلي": "Internal editorial template",
  "فحص مسار داخلي": "Internal workflow check",
  "كل القرارات تمت مراجعتها.": "All decisions have been reviewed.",
  "حزمة الأسبوع بانتظار قرارك الواحد": "Weekly batch awaiting your one decision",
  "جهّز حزمة أسبوع كاملة للفيديوهات ثم اعتمدها أو ارفضها مرة واحدة.": "Prepare a full week batch for videos, then approve or reject it once.",
  "{0} نشط · {1} متوقف": "{0} active · {1} paused",
  "{0} مفعّل · {1} تشغيلات مسجلة": "{0} enabled · {1} recorded runs",
  "{0} عناصر جاهزة للمراجعة": "{0} items ready for review",
  "فتح المخطط": "Open planner",
  "لا توجد حزم توقيت بعد.": "No timing batches yet.",
  "كل حزم التوقيت تمت مراجعتها.": "All timing batches have been reviewed.",
  "اعتماد الحزمة": "Approve batch",
  "رفض الحزمة": "Reject batch",
  "إزالة من الحزمة": "Remove from batch",
  "المرحلة والمتبقي والبدائل لكل مهمة": "Stage, remaining work, and backups per task",
  "صفحة الوكلاء": "Agents page",
  "لا توجد ملفات حالة بعد.": "No state files yet.",
  "ما تبقى:": "Remaining:",
  "الأخطاء السابقة:": "Previous errors:",
  "لا شيء": "None",
  "نفدت المحاولات": "Attempts exhausted",
  "نشط": "Active",
  "متوقف": "Paused",
  "مفعّل": "Enabled",
  "الإصدار {0}": "Version {0}",
  "جاهز": "Ready",
  "فتح المكتبة": "Open library",
  "المكتبة فارغة بعد.": "Library is still empty.",
  "بعد الموافقة على مسودة ستظهر هنا جاهزة للمراجعة والتنزيل.": "After a draft is approved it will appear here ready for review and download.",
  "عناصر جاهزة للمراجعة": "items ready for review",
  "سجل قراراتك وخطواتك الأخيرة": "Your recent decisions and steps",
  "لا نشاط مسجل بعد.": "No activity recorded yet.",
  "لوحات نظرة عامة": "Overview widgets",
  "عند نفاد المحاولات يتوقف العمل ويُرسل تقرير للمالك بدل استهلاك لا نهائي. أخطاء الزملاء تُبلَّغ للمالك ولا تُصلح ذاتيًا.": "When attempts run out, work stops and a report is sent to the owner instead of endless consumption. Colleague errors are reported to the owner and never fixed silently.",
  "أفكارك تعمل. ": "Your ideas are in motion. ",
  "الفصول": "Chapters",
  "لا توجد مسارات بعد.": "No workflows yet.",
  "لا توجد مشاريع بعد.": "No projects yet.",
  "اليوم": "Day",
  "السوق": "Market",
  "الموسم": "Season",
  "ملاحظة": "Note",
  "جدول أسبوعي — {0}": "Weekly schedule — {0}",
  "أنت": "You",
  "إرسال": "Send",
  "مثال: الإنجليزية": "Example: English",
  "خطوتك التالية": "Your next step",
  "راجع طلبات الموافقة المعلقة أولًا.": "Review pending approval requests first.",
  "اعتمد حزمة التوقيت الأسبوعية أو ارفضها.": "Approve or reject the weekly timing batch.",
  "راجع مهامًا نفدت محاولاتها في ملفات الحالة.": "Review tasks that exhausted their attempts in the state files.",
  "افتح سير عمل لمراجعة خطواته.": "Open a workflow to review its steps.",
  "يمكنك المراجعة والرفض فقط حتى يرفع الإيقاف.": "You can review and reject only until the stop is lifted.",
  "أخفَيت كل اللوحات. فعّل لوحة من الأزرار أعلاه.": "You hid all widgets. Enable one from the buttons above.",
  "ابدأ بمشروع جديد من صفحة المشاريع.": "Start with a new project from the Projects page.",
  "أنشئ أول سير عمل من صفحة سير العمل.": "Create your first workflow from the Workflows page.",

  "مركز الموافقات": "Approvals center",
  "آخر النشاط": "Recent activity",
  السجل: "Log",
  "آخر تحديث": "Last updated",
  "ابدأ صغيرًا. ابنِ باستمرار.": "Start small. Build consistently.",
  "أطلق مسارًا واحدًا، اختبره، ثم وسّع مشاريعك عندما تكون جاهزًا.":
    "Launch one workflow, test it, then expand your projects when you’re ready.",
  "اكتشف مشاريعك": "Discover your projects",
  "بوابة الموافقة إلزامية": "Approval gate required",
  "قوالب البداية توضيحية · الوكلاء والمنصات لم تُربط بعد":
    "Starter templates are illustrative · Agents and platforms are not connected yet",
  "مساحة البناء": "Build Space",
  "مشاريعك، من الفكرة إلى الأثر.": "Your projects, from idea to impact.",
  "مساحة مستقلة لكل فكرة. أنت تختار الاتجاه، وTarezo ينظّم الخطوات.":
    "A dedicated space for every idea. You choose the direction, and Tarezo organizes the steps.",
  "مشروع جديد": "New project",
  "كل المشاريع": "All projects",
  "البحث عن مشروع…": "Search projects…",
  "فكرة توضيحية": "Sample idea",
  "قيد التخطيط": "Planning",
  "أضف تفاصيل مشروعك وابدأ بتخطيط أول مسار.":
    "Add project details and start planning your first workflow.",
  "مرحلة التخطيط": "Planning stage",
  "لم يبدأ الإنتاج": "Production not started",
  "فتح المشروع": "Open project",
  "فكرتك التالية تبدأ هنا": "Your next idea starts here",
  "أضف مشروعًا جديدًا لمساحتك": "Add a new project to your space",
  "لا توجد نتائج": "No results",
  "جرّب كلمة أخرى أو أضف مشروعًا جديدًا.":
    "Try another word or add a new project.",
  "كل مسارات العمل": "All workflows",
  "تحرير المسار يلغي موافقات الإصدار السابق":
    "Editing the workflow cancels approvals from the previous version",
  "محرر سير العمل": "Workflow editor",
  "رتّب الخطوات، خصّص كل عقدة، ثم أرسل طلبًا للمراجعة. هذا محرر خطي داخلي وليس محرك n8n مدمجًا.":
    "Arrange the steps, customize each node, then submit a review request. This is an internal linear editor, not an integrated n8n engine.",
  "الموافقة ليست قابلة للتجاوز": "Approval cannot be bypassed",
  "طلب التشغيل يُسجّل في مركز الموافقات. الموافقة الحالية تسمح بفحص داخلي فقط؛ لا نشر ولا استدعاء AI غير مربوط.":
    "The run request is recorded in the approvals center. Current approval allows internal testing only; no publishing or calls to unconnected AI.",
  "فتح مركز الموافقات": "Open approvals center",
  "الخطوة التالية: ربط الوكلاء": "Next step: Connect agents",
  "حدد مزودًا مناسبًا، واختبر جودة المخرجات والتكلفة قبل تمكين إنتاج فعلي. لا وصول تلقائي للكود أو الأموال.":
    "Choose a suitable provider, and test output quality and cost before enabling real production. No automatic access to code or funds.",
  "محرك الأتمتة": "Automation engine",
  "كل خطوة، في مسار واضح.": "Every step, in a clear workflow.",
  "ابنِ مساراتك بصريًا وراجع كل إجراء قبل تنفيذه.":
    "Build workflows visually and review every action before it runs.",
  "سير عمل جديد": "New workflow",
  "كل المسارات": "All workflows",
  "جاهزة للمراجعة": "Ready for review",
  المسودات: "Drafts",
  "موافقة لكل تشغيل": "Approval required for every run",
  "· الإصدار": "· version",
  "إعداد {0} للمراجعة": "Set up {0} for review",
  "فحص داخلي": "internal check",
  "الموافقة أولًا. التنفيذ ثانيًا.": "Approval first. Execution second.",
  "راجع الإجراء والهدف والتكلفة قبل أن تقرر. لا يُعدّ قبول الطلب نشرًا على أي منصة.":
    "Review the action, goal, and cost before deciding. Accepting a request does not publish anything on any platform.",
  "طلبات بانتظارك": "requests awaiting your decision",
  "واتساب غير مربوط بعد. يمكنك اتخاذ القرار هنا، ولا يرسل الموقع رسائل تلقائية حاليًا.":
    "WhatsApp isn’t connected yet. You can make decisions here, and the site does not currently send automatic messages.",
  "إعداد واتساب": "Set up WhatsApp",
  "بانتظار المراجعة": "Awaiting review",
  "موافق عليها": "Approved",
  "غير موافق عليها": "Not approved",
  "كل الطلبات": "All requests",
  "نوع الإجراء": "Action type",
  "قالب مسودة داخلي": "Internal draft template",
  التكلفة: "Cost",
  "التنفيذ الخارجي": "External execution",
  "غير مفعّل": "Not enabled",
  "مقترح توضيحي قابل للمراجعة": "Illustrative proposal for review",
  "مراجعة واتخاذ القرار": "Review and decide",
  "لا توجد طلبات هنا": "No requests here",
  "طلبات التشغيل والمسودات الجديدة ستظهر هنا قبل التنفيذ.":
    "New operating requests and drafts will appear here before execution.",
  "عرض سير العمل": "View workflow",
  "مكان واحد لكل ما تبنيه.": "One place for everything you build.",
  "احفظ المسودات والخطط. القوالب الداخلية ليست مخرجات ذكاء اصطناعي ولا منتجات منشورة.":
    "Save drafts and plans. Internal templates are not AI-generated outputs or published products.",
  "قالب داخلي": "Internal template",
  "قراءة المسودة": "Read draft",
  "تنزيل المسودة": "Download draft",
  "أول إنتاج لك يبدأ بقرار.": "Your first creation starts with a decision.",
  "اطلب مسودة لمشروعك، ثم وافق عليها من مركز الموافقات. ستظهر هنا الخطة التحريرية الداخلية بعد موافقتك.":
    "Request a draft for your project, then approve it from the approvals center. The internal editorial plan will appear here after you approve it.",
  "طلب مسودة جديدة": "Request a new draft",
  "مسودات المحتوى": "Content drafts",
  "الكتب والقصص": "Books and stories",
  "خطط التصميم": "Design plans",
  "قالب تحريري داخلي — قابل للتحرير خارج الموقع، ويحتاج تطويرًا ومراجعة قبل النشر.":
    "Internal editorial template — editable outside the site and needs development and review before publication.",
  "تنزيل النص": "Download text",
  "وكيل المحتوى": "Content Agent",
  "محررك ومخطط النشر": "Your editor and publishing planner",
  "بحث الأفكار، إعداد النصوص والعناوين، وتجهيز خطة محتوى أصلي للمراجعة.":
    "Research ideas, prepare copy and headlines, and create a content plan for original work to review.",
  "كتابة النصوص": "Copywriting",
  "خطة النشر": "Publishing plan",
  "مراجعة الحقوق": "Rights review",
  "وكيل الكتب": "Books Agent",
  "من الفكرة إلى مخطوط": "From Idea to Manuscript",
  "تخطيط الكتب، تنظيم الفصول، ومراجعة اللغة. يبدأ بمسودة واحدة قبل التوسع.":
    "Plan books, organize chapters, and review language. Start with a single draft before expanding.",
  "تقسيم الفصول": "Chapter Outlines",
  "قصص أصلية": "Original Stories",
  "تدقيق لغوي": "Proofreading",
  "وكيل الأطفال": "Children’s Agent",
  "خيال آمن، بقواعد واضحة": "Safe Fiction, with Clear Rules",
  "قصص وأفكار مناسبة للعمر، مع مراجعة بشرية إلزامية للسلامة والخصوصية.":
    "Age-appropriate stories and ideas, with mandatory human review for safety and privacy.",
  "قصص الأطفال": "Children’s Stories",
  "مراجعة العمر": "Age Review",
  "كتب التلوين": "Coloring Books",
  "وكيل التصميم": "Design Agent",
  "أفكار تتحول إلى منتجات": "Ideas Turned into Products",
  "موجزات تصميم أصلي للطباعة عند الطلب، ومراجعة العلامات التجارية قبل الإنتاج.":
    "Original print-on-demand design briefs, with trademark review before production.",
  "موجز التصميم": "Design Brief",
  "أفكار الملابس": "Apparel Ideas",
  "مراجعة الأصالة": "Originality Review",
  "فريقك الرقمي": "Your Digital Team",
  "وكلاء متخصصون. قرار واحد لك.": "Specialized agents. One decision is yours.",
  "هذه أدوار جاهزة للتهيئة، وليست وكلاء يعملون الآن. اختر مزودًا واختبره قبل التفعيل.":
    "These are roles ready to be configured, not agents that are currently running. Choose a provider and test it before activation.",
  "ابدأ بأدوات محلية، ثم تطوّر عند الحاجة.":
    "Start with local tools, then scale up when needed.",
  "Ollama وQwen3 خيار بداية للكتابة. لا رسوم API محلية، لكن تشغيلهما يحتاج جهازًا مناسبًا.":
    "Ollama and Qwen3 are a starting option for writing. No local API fees, but running them requires a suitable device.",
  "مصادر الأدوات": "Tool Sources",
  "غير متصل": "Offline",
  "المزود المقترح": "Suggested Provider",
  "إعدادات الوكيل": "Agent Settings",
  "وكيل الاستثمار والتداول": "Investment and Trading Agent",
  "مرحلة مستقبلية مقفلة. لا اتصال بوسيط ولا تداول بأموال حقيقية.":
    "Locked for a future phase. No broker connection or real-money trading.",
  "مقفل حاليًا": "Currently Locked",
  "إعداد الوكيل": "Agent Setup",
  "هذا الوكيل غير متصل، ولم يُفعّل أي نموذج أو استدعاء مدفوع.":
    "This agent is offline, and no model or paid call has been activated.",
  "تبديل المزود سيحتاج موصلًا معتمدًا واختبارًا. لا تدخل مفاتيح API في المتصفح أو المحادثة. سنستخدم تخزين الأسرار الخاص بالخادم عند الربط.":
    "Switching providers will require an approved connector and testing. Don’t enter API keys in the browser or chat. We’ll use the server’s secret storage when connecting.",
  "يمكنك الآن إنشاء مسارات ومراجعة قوالب تحريرية داخلية. التوليد الفعلي بالذكاء الاصطناعي يحتاج نقطة اتصال وحوسبة متاحة.":
    "You can create workflows and review internal editorial templates now. Actual AI generation requires an available endpoint and compute.",
  "مراجعة التكاملات": "Review Integrations",
  "إرسال تفاصيل الإجراء واستقبال قرار المالك. يحتاج Meta Cloud API ورقمًا وقوالب معتمدة وWebhook.":
    "Send action details and receive the owner’s decision. Requires Meta Cloud API, a phone number, approved templates, and a Webhook.",
  "بانتظار الربط": "Awaiting Connection",
  "موافقة المالك": "Owner Approval",
  "لا رسائل تُرسل حاليًا. الربط يحتاج بيانات حسابك واختبار توقيع الرد وربطه بالطلب. نبدأ ببيئة اختبار قبل أي رسائل إنتاج أو تكلفة.":
    "No messages are being sent right now. Connecting requires your account details and testing the reply signature and linking it to the request. We’ll start in a test environment before sending any production messages or incurring costs.",
  "محرك أتمتة خارجي اختياري للاستخدام الخاص. المحرر الحالي داخل Tarezo ليس نسخة n8n مدمجة.":
    "An optional external automation engine for private use. The current editor inside Tarezo is not an embedded version of n8n.",
  "تنسيق الأتمتة": "Automation Orchestration",
  "Community مجاني للاستخدام الذاتي وفق ترخيصه. يحتاج استضافة مستقلة مناسبة. لا n8n Cloud مدفوع أو تشغيل دائم مفعل هنا.":
    "Community is free to use for self-hosting under its license. It requires suitable independent hosting. Paid n8n Cloud or always-on operation is not enabled here.",
  "تشغيل نماذج كتابة محلية مثل Qwen3. يوفر واجهة أدوات، ويحتاج حوسبة وجهازًا مناسبًا.":
    "Run local writing models such as Qwen3. It provides a tools interface and requires computing resources and a suitable device.",
  "نماذج محلية": "Local models",
  "لا نموذج محلي مثبت داخل هذه الاستضافة. تشغيل محلي لا يعني API سحابي مجاني. راجع ترخيص وزن النموذج ومواصفات جهازك قبل الربط.":
    "No local model is installed on this hosting. Running locally does not mean free cloud API access. Check the model weights’ license and your device’s specifications before connecting.",
  "محتوى قصير أصلي ومملوك أو مرخص. الربح وأذونات النشر يعتمدان على شروط المنصة وبلدك.":
    "Original content that you own or are licensed to use. Earnings and publishing permissions depend on the platform’s terms and your country.",
  "نشر المحتوى": "Publish content",
  "لن تُرفع فيديوهات دون ربط OAuth وحقوق المحتوى ومراجعة واضحة. تقسيم مسلسل مملوك لطرف آخر ليس طريقًا مضمونًا أو مسموحًا للربح.":
    "Videos won’t be uploaded without OAuth connection, content rights, and a clear review process. Splitting up a series owned by someone else is not a guaranteed or permitted way to earn money.",
  "تجهيز كتب وقصص أصلية للبيع. النشر في البداية يدوي بعد مراجعة الكتاب وأهلية حسابك.":
    "Prepare original books and stories for sale. Publishing is manual at first, after reviewing the book and your account’s eligibility.",
  "نشر يدوي لاحقًا": "Manual publishing later",
  "لا تكامل API عام للنشر مفعّل في Tarezo. يحتاج حسابك وبيانات السحب والضرائب، والإفصاح عن المحتوى المولد بالذكاء الاصطناعي وفق السياسة.":
    "No public API publishing integration is enabled in Tarezo. Your account, payout and tax details, and disclosure of AI-generated content are required under the policy.",
  "بيع ملفات رقمية دون اشتراك شهري أساسي، مع رسوم عند البيع وشروط لوسيلة السحب.":
    "Sell digital files without a basic monthly subscription, with fees on sales and payout method requirements.",
  "المنتجات الرقمية": "Digital products",
  "هناك رسوم عند البيع، وليس ربحًا مجانيًا مضمونًا. نتحقق من بلدك ووسيلة السحب أولًا. لم يُنشأ متجر أو يُرفع منتج.":
    "There are fees on sales; free profit is not guaranteed. We’ll check your country and payout method first. No store has been created or product uploaded.",
  "طباعة عند الطلب دون مخزون. قد تحتاج دفع تكلفة التنفيذ قبل وصول أرباح البيع.":
    "Print on demand with no inventory. You may need to pay fulfillment costs before sales earnings arrive.",
  "طباعة عند الطلب": "Print on demand",
  "بداية الحساب لا تساوي صفر رأس مال لتنفيذ الطلبات. تكلفة المنتج والشحن تموّل عند التنفيذ؛ لا متجر مربوط أو طلبات شراء مفعلة.":
    "Creating an account doesn’t mean orders can be fulfilled with zero capital. Product and shipping costs are paid at fulfillment; no store is connected and no purchase orders are enabled.",
  "متجر للمنتجات الأصلية والرقمية. قد توجد رسوم فتح متجر وإدراج ومبيعات.":
    "A store for original and digital products. Store opening, listing, and sales fees may apply.",
  "بانتظار مراجعة التكلفة": "Awaiting cost review",
  "البيع الإلكتروني": "Online selling",
  "ليس خيار بداية بلا كلفة مؤكدة. لا حساب أو إدراج أو رسوم مفعلة هنا. الربط يتطلب مراجعة الأهلية والرسوم أولًا.":
    "Not a confirmed no-cost way to get started. No account, listing, or fees are enabled here. Eligibility and fees must be reviewed before connecting.",
  "كل أدواتك، في مكان واحد": "All your tools, in one place",
  "اربط عندما تكون جاهزًا.": "Connect when you’re ready.",
  "الحالة هنا تعكس الاتصال الفعلي. لا بيانات تجريبية تُعرض كأنها حسابات مربوطة.":
    "The status here reflects the actual connection. No test data is presented as connected accounts.",
  "متطلبات الربط": "Connection requirements",
  التكامل: "Integration",
  "المعلومات التالية خطة إعداد، وليست اتصالًا مفعّلًا.":
    "The following is a setup plan, not an active connection.",
  "رقم المالك المحفوظ": "Saved owner number",
  "لم تضف رقمًا بعد": "You haven’t added a number yet",
  "لا تُعرض مفاتيح API أو تُخزن في المتصفح. سنستخدم أسرار الخادم وتفويض المنصة عند تفعيل موصل حقيقي.":
    "API keys are not displayed or stored in the browser. We’ll use server secrets and platform authorization when a real connector is enabled.",
  "إعداد رقم المالك": "Set up owner number",
  "التوثيق الرسمي": "Official documentation",
  "النمو، خطوة بخطوة": "Growth, step by step",
  "الأرقام الحقيقية فقط.": "Real numbers only.",
  "لا مصدر مالي أو متجر متصل بعد. ستظهر التقارير عند وصول بيانات مبيعات موثقة.":
    "No financial source or store is connected yet. Reports will appear when verified sales data is received.",
  "إجمالي الإيرادات": "Total revenue",
  "لم تصل بيانات من مصدر مالي":
    "No data has been received from a financial source",
  "المبيعات المسجلة": "Recorded sales",
  "لا متجر متصل حاليًا": "No store is currently connected",
  "الإنفاق الخارجي": "External spending",
  "لا عمليات شراء ينفذها هذا التطبيق": "This app does not make purchases",
  "أداء مشاريعك": "Your project performance",
  "رسم الأداء يبدأ ببيانات حقيقية.":
    "The performance chart starts with real data.",
  "اربط مصدرًا معتمدًا بعد مراجعة الأهلية. لن نعرض توقعات أو أرباحًا وهمية بدلًا من مبيعاتك.":
    "Connect an approved source after eligibility review. We won’t show fake forecasts or earnings in place of your sales.",
  "عرض مصادر البيع": "View sales sources",
  "خارطة نمو مدروسة": "A thoughtful growth roadmap",
  "فكرة أصلية": "Original idea",
  "اختر مشروعًا واحدًا وجمهورًا واضحًا.":
    "Choose one project and a clearly defined audience.",
  "منتج صغير": "Small product",
  "جهّز مسودة وراجع الجودة والحقوق.":
    "Prepare a draft and review its quality and rights.",
  "بيع واختبار": "Sell and test",
  "أطلق بعد ربط الحسابات ومراجعة التكلفة.":
    "Launch after connecting accounts and reviewing costs.",
  "توسّع بالأرباح": "Scale with profits",
  "حسّن الأدوات بعد تسجيل عائد فعلي.":
    "Upgrade your tools after recording actual returns.",
  "الاستثمار والتداول — ليس الآن": "Investing and trading — not now",
  "مكان محفوظ للمرحلة المستقبلية. لا حساب وسيط أو أوامر تداول أو توصيات شراء تلقائية.":
    "Reserved for a future phase. No brokerage account, trading orders, or automatic buy recommendations.",
  مقفل: "Locked",
  "الوصول للمالك فقط": "Owner access only",
  "التحقق من الهوية يحدث في الخادم لكل قراءة وكتابة، وليس عبر إخفاء الأزرار.":
    "Identity verification happens on the server for every read and write—not by hiding buttons.",
  مطبّق: "Implemented",
  "التحقق برمز تطبيق المصادقة مفعّل على حسابك.":
    "Authenticator app verification is enabled on your account.",
  "تفعيل اختياري حقيقي عبر تطبيق المصادقة. غير مفعّل حتى تُكمل الإعداد.":
    "Genuine optional verification via an authenticator app. Not enabled until you complete setup.",
  "يحتاج إعدادًا": "Setup required",
  "بوابة موافقة وإيقاف طارئ": "Approval gate and emergency stop",
  "لا تستهلك الموافقة مرتين، وتعديل المسار يبطل طلبات الإصدار القديم. الخادم يمنع التنفيذ وقت الإيقاف.":
    "Don’t use approval twice. Changing the route invalidates requests from the previous version. The server blocks execution while paused.",
  "الأسرار وطلبات التغيير": "Secrets and change requests",
  "لا مفاتيح API في العميل. طلبات التغيير تستخدم JSON وترويسة مخصصة، دون سماح CORS عام.":
    "No API keys in the client. Change requests use JSON and a dedicated header, with no blanket CORS access.",
  "طبقة تطبيق": "Application layer",
  "نسخ بياناتك واستعادتها": "Export and restore your data",
  "يمكن تنزيل نسخة JSON من مساحة العمل. النسخ الاحتياطي التلقائي والاستعادة لم يفعّلا بعد.":
    "You can download a JSON copy of your workspace. Automatic backups and restore aren’t enabled yet.",
  "تصدير يدوي": "Manual export",
  "WAF وفخاخ التسلل": "WAF and intrusion traps",
  "لا جدار مستقل أو فخاخ مفعلة. يلزم إعداد البنية واختبارها قبل الادعاء بوجود حماية DDoS.":
    "No standalone firewall or active traps. Infrastructure must be configured and tested before claiming DDoS protection.",
  "مرحلة لاحقة": "Later phase",
  "حماية واضحة، دون مبالغة": "Clear protection, no exaggeration",
  "مساحتك الخاصة. بقواعد ثابتة.": "Your private workspace. With fixed rules.",
  "الاختبارات تقلل المخاطر، لكنها لا تعني استحالة الاختراق. نعرض ما طُبّق وما يحتاج إعدادًا.":
    "Tests reduce risk, but they don’t make breaches impossible. We show what’s been implemented and what still needs setup.",
  "إدارة التحقق بخطوتين": "Manage two-step verification",
  "تفعيل التحقق بخطوتين": "Enable two-step verification",
  "تصدير مساحة العمل": "Export workspace",
  "سجل المراقبة": "Activity log",
  "قرارات وتحديثات التطبيق، وليس سجل شبكة أو كشف اختراق كامل":
    "App decisions and updates—not a network log or a complete breach report",
  "كل النشاط": "All activity",
  "عمليات داخلية": "Internal operations",
  تنبيهات: "Alerts",
  داخلي: "Internal",
  تنبيه: "Alert",
  معلومة: "Information",
  "تحكم يناسبك": "Control that works for you",
  "إعدادات مساحة عملك.": "Your workspace settings.",
  "إعدادات المالك محفوظة في قاعدة البيانات. لا تمنح الميزانية هنا تفويضًا لإنفاق خارجي.":
    "Owner settings are stored in the database. Setting a budget here does not authorize external spending.",
  "المعلومات والتكلفة": "Information and cost",
  "الرقم إعداد تخطيطي لربط واتساب لاحقًا، ولن تُرسل إليه رسائل الآن.":
    "This number is a planning setting for a future WhatsApp connection; no messages will be sent to it now.",
  "اسم مساحة العمل": "Workspace name",
  "Tarezo — مساحة خاصة": "Tarezo — Private Workspace",
  "رقم واتساب للمالك": "Owner’s WhatsApp number",
  "حد الميزانية اليومي المخطط — USD": "Planned daily budget limit — USD",
  "البداية بحد صفر. هذا حقل تخطيط وليس محفظة أو نظام دفع؛ لا تكاليف فعلية تُنفذ من هذا التطبيق.":
    "Start with a zero limit. This is a planning field, not a wallet or payment system; no actual costs are incurred by this app.",
  "توزيع المهام على النماذج": "Task-to-model routing",
  "اختر مزودًا ومعرّف موديل لكل مهمة. هذه إعدادات محفوظة فقط؛ لا يبدأ توليد أو اتصال تلقائي.":
    "Choose a provider and model ID for each task. These are saved preferences only; no generation or automatic connection starts.",
  "سيناريو Pip Post": "Pip Post scenario",
  "كتابة الكتب": "Book writing",
  "المهام السريعة": "Quick tasks",
  "المزود الأساسي": "Primary provider",
  "معرّف الموديل الأساسي": "Primary model ID",
  "أدخل معرّف الموديل من قائمة المزود": "Enter a model ID from the provider’s list",
  "المزود الاحتياطي": "Fallback provider",
  "معرّف الموديل الاحتياطي": "Fallback model ID",
  "أدخل معرّف الموديل الاحتياطي": "Enter a fallback model ID",
  "الإعداد الافتراضي: Pip على Gemini، الكتب على OpenAI، والمهام السريعة على Groq؛ OpenRouter وDeepSeek متاحان كبدائل يدوية. لا يحدث تحويل تلقائي عند الفشل.":
    "Defaults: Pip uses Gemini, books use OpenAI, and quick tasks use Groq; OpenRouter and DeepSeek are available as manual alternatives. No automatic failover occurs.",
  "أنشئ مفتاح Gemini والصقه للفحص": "Create a Gemini key and paste it for checking",
  "أنشئ مفتاح API في Google AI Studio، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». البرنامج يستخدم فحص قراءة فقط.":
    "Create an API key in Google AI Studio, paste it below, then select Save and check. The app uses a read-only check.",
  "افتح صفحة مفاتيح Gemini": "Open Gemini API keys",
  "أنشئ مفتاح OpenAI والصقه للفحص": "Create an OpenAI key and paste it for checking",
  "أنشئ مفتاح API من صفحة OpenAI، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص لا يولّد محتوى.":
    "Create an API key on OpenAI, paste it below, then select Save and check. The check does not generate content.",
  "افتح صفحة مفاتيح OpenAI": "Open OpenAI API keys",
  "أنشئ مفتاح Groq والصقه للفحص": "Create a Groq key and paste it for checking",
  "أنشئ مفتاحًا من لوحة Groq، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص يقرأ قائمة النماذج فقط.":
    "Create a key in the Groq console, paste it below, then select Save and check. The check only reads the model list.",
  "افتح صفحة مفاتيح Groq": "Open Groq API keys",
  "أنشئ مفتاح OpenRouter والصقه للفحص": "Create an OpenRouter key and paste it for checking",
  "أنشئ مفتاحًا من صفحة OpenRouter، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص» للتحقق من قراءة بيانات المفتاح.":
    "Create a key on OpenRouter, paste it below, then select Save and check to verify read access to key information.",
  "افتح صفحة مفاتيح OpenRouter": "Open OpenRouter API keys",
  "أنشئ مفتاح DeepSeek والصقه للفحص": "Create a DeepSeek key and paste it for checking",
  "أنشئ مفتاح API من DeepSeek Platform، الصقه في الخانة أدناه ثم اضغط «حفظ وفحص». الفحص يقرأ قائمة النماذج فقط.":
    "Create an API key in DeepSeek Platform, paste it below, then select Save and check. The check only reads the model list.",
  "افتح صفحة مفاتيح DeepSeek": "Open DeepSeek API keys",
  "اختر المهمة التي تريد اختبارها": "Choose the task to test",
  "الموديل المرتبط بهذه المهمة: {0}": "Model configured for this task: {0}",
  "غير محدد": "Not configured",
  "سيُرسل اختبار توليد قصير واحد بعد تأكيدك؛ قد يستهلك قدرًا بسيطًا من رصيد المزود. لا إعادة محاولة تلقائية ولا نحتفظ بالنص المُولّد.":
    "After your confirmation, one short generation test will be sent; it may use a small amount of provider credits. No automatic retry; generated text is not retained.",
  "سيُرسل طلب توليد قصير واحد إلى {0} للمهمة {1} باستخدام الموديل {2}. قد يستهلك قدرًا بسيطًا من رصيد المزود. لن نعيد الطلب تلقائيًا أو نحفظ النص. هل تريد المتابعة؟":
    "One short generation request will be sent to {0} for {1} using model {2}. It may use a small amount of provider credits. The request will not be retried automatically and the text will not be saved. Continue?",
  "اختبار توليد صغير": "Run a small generation test",
  "جارٍ اختبار توليد صغير…": "Running a small generation test…",
  "اسم الموديل كما أبلغ به رد المزود: {0}": "Model name reported in the provider response: {0}",
  "لم يتضمن رد المزود اسم موديل؛ لم نخمنه.": "The provider response did not include a model name; none was guessed.",
  "تعذر تنفيذ اختبار التوليد. تحقق من الإعدادات ثم أعد المحاولة.": "The generation test could not be completed. Check the settings and try again.",
  "نجح اختبار التوليد الصغير مع {0}. لم نحتفظ بالنص المُولّد.": "The small generation test succeeded with {0}. Generated text was not retained.",
  "رفض {0} المفتاح؛ راجع المفتاح المحفوظ.": "{0} rejected the key; check the saved key.",
  "رفض المزود الطلب برمز 402؛ قد يرتبط ذلك برصيد أو قيد حساب. لم نعرض تفاصيل الرد.": "The provider rejected the request with HTTP 402; this may relate to account credits or a restriction. Response details were not shown.",
  "رفض {0} الطلب بسبب صلاحية أو قيد وصول.": "{0} rejected the request because of a permission or access restriction.",
  "لم يجد {0} الموديل أو المسار المطلوب؛ راجع معرّف الموديل في الإعدادات.": "{0} could not find the requested model or endpoint; check the model ID in settings.",
  "رفض {0} الطلب بسبب حدّ الاستخدام؛ لم تتم إعادة المحاولة.": "{0} rejected the request due to a usage limit; it was not retried.",
  "فشل طلب {0} برمز HTTP {1}. لم نعرض جسم الرد.": "The request to {0} failed with HTTP {1}. The response body was not shown.",
  "أعاد {0} ردًا غير مفهوم؛ لم نعتبر الاختبار ناجحًا.": "{0} returned an unreadable response; the test was not counted as successful.",
  "وصل رد ناجح من {0} لكن لم يظهر نص توليد صالح؛ لم نعتبر الاختبار ناجحًا.": "{0} returned a successful status but no valid generated text was found; the test was not counted as successful.",
  "تعذر الاتصال بـ{0} أو انتهت مهلة الاختبار. لم تتم إعادة المحاولة.": "Could not connect to {0} or the test timed out. It was not retried.",
  "الإيقاف الطارئ مفعّل؛ لم يُرسل أي طلب إلى مزود الذكاء الاصطناعي.": "Emergency stop is active; no request was sent to the AI provider.",
  "هذا المزود غير مربوط بالمهمة المحددة. عدّل توجيه المهمة في الإعدادات.": "This provider is not linked to the selected task. Update task routing in settings.",
  "لم يُحفظ معرّف موديل لهذه المهمة والمزود. أضفه من الإعدادات أولًا.": "No model ID is saved for this task and provider. Add one in settings first.",
  "معرّف الموديل المحفوظ يتجاوز الحد المسموح؛ صحّحه في الإعدادات.": "The saved model ID exceeds the allowed length; correct it in settings.",
  "لا يوجد مفتاح مشفّر محفوظ لـ{0}. احفظ المفتاح أولًا.": "No encrypted key is saved for {0}. Save the key first.",
  "تعذر فك المفتاح المشفّر؛ احفظ مفتاح المزود من جديد.": "The encrypted key could not be decrypted; save the provider key again.",
  "حفظ الإعدادات": "Save settings",
  "قواعد التشغيل": "Operating rules",
  "قواعد ثابتة تحافظ على القرار في يدك.":
    "Fixed rules that keep decisions in your hands.",
  "موافقة المالك قبل التنفيذ": "Owner approval before execution",
  "إلزامية لكل تشغيل داخلي، ولا يمكن تعطيلها.":
    "Required for every internal operation and cannot be disabled.",
  إلزامية: "Required",
  "رمز من تطبيق مصادقة على هاتفك.":
    "A code from an authenticator app on your phone.",
  إدارة: "Manage",
  إعداد: "Set up",
  "العمل على مدار الساعة": "Work around the clock",
  "لم تُفعّل استضافة عامل دائم أو جدولة خارجية.":
    "No permanent worker hosting or external scheduling has been enabled.",
  "الاستثمار والتداول": "Investing and trading",
  "وحدة مستقبلية غير متصلة.": "A future, unconnected module.",
  "تصدير بياناتي": "Export my data",
  "إيقاف طارئ": "Emergency stop",
  "أنا مساعد التخطيط في Tarezo. أستطيع تنظيم الخطوات بقواعد محلية، لكنني غير متصل بنموذج ذكاء اصطناعي الآن.\nاكتب نوع المشروع: كتاب، محتوى، أطفال أو ملابس، وسأقترح مسار بداية دون تنفيذ أو إنفاق.":
    "I’m Tarezo’s planning assistant. I can organize steps using local rules, but I’m not connected to an AI model right now.\nEnter a project type—book, content, children’s products, or clothing—and I’ll suggest a starting path without executing anything or spending money.",
  "ابدأ بمشروع واحد وفكرة أصلية. حدد الجمهور، جهّز موجزًا، ثم اطلب قالب مسودة وراجعه من مركز الموافقات. ربط المنصات والتوليد AI يأتيان بعد إعداد المزود. لا تنفيذ تلقائي الآن.":
    "Start with one project and an original idea. Define your audience, prepare a brief, then request a draft template and review it in the approvals center. Platform connections and AI generation come after provider setup. Nothing is executed automatically right now.",
  "مسار مقترح للكتاب:\n1. حدد القارئ والفكرة الأصلية.\n2. اكتب فهرسًا وموجزًا لكل فصل.\n3. اطلب قالب مسودة داخل المكتبة ووافق عليه.\n4. راجع اللغة والحقوق يدويًا.\n5. جهز PDF أو EPUB لاحقًا، ثم انشر يدويًا بعد التحقق من أهلية KDP أو Gumroad.\nهذه خطة محلية ثابتة، وليست كتابًا مولدًا أو تقدير أرباح.":
    "Suggested book workflow:\n1. Define the reader and original idea.\n2. Write a table of contents and a brief for each chapter.\n3. Request an internal draft template from the library and approve it.\n4. Review the language and rights manually.\n5. Prepare a PDF or EPUB later, then publish manually after checking eligibility for KDP or Gumroad.\nThis is a fixed local plan, not a generated book or an earnings estimate.",
  "مسار مقترح للأطفال:\n1. اختر عمرًا محددًا ورسالة تعليمية واحدة.\n2. خطط قصة قصيرة بلغة بسيطة.\n3. راجع ملاءمة المحتوى والخصوصية بشريًا.\n4. توليد الصور يحتاج موصلًا ونموذجًا بترخيص مناسب.\n5. لا نشر قبل مراجعة الحقوق والسلامة.\nيمكنك الآن طلب قالب تحريري داخلي فقط.":
    "Suggested workflow for children’s content:\n1. Choose a specific age group and one educational message.\n2. Plan a short story in simple language.\n3. Have a person review content suitability and privacy.\n4. Image generation requires a connector and a suitably licensed model.\n5. Do not publish before reviewing rights and safety.\nYou can request an internal editorial template only for now.",
  "مسار مقترح للملابس:\n1. اكتب موجزًا لتصميم أصلي دون علامات تجارية.\n2. جهز الرسم باستخدام أداة محلية مناسبة.\n3. راجع الطباعة والألوان والحقوق.\n4. تحقق من تكلفة المنتج والشحن؛ Printful قد يحتاج تمويل التنفيذ قبل وصول أرباحك.\n5. لا رفع أو شراء تلقائي من Tarezo حاليًا.":
    "Suggested clothing workflow:\n1. Write a brief for an original design without trademarks.\n2. Prepare the artwork using a suitable local tool.\n3. Review the print, colors, and rights.\n4. Check product and shipping costs; Printful may require you to fund fulfillment before your earnings arrive.\n5. Uploading or purchasing automatically through Tarezo is not currently available.",
  "مسار مقترح للمحتوى:\n1. اختر موضوعًا أصليًا بدل إعادة رفع مسلسل دون ترخيص.\n2. اكتب نصًا قصيرًا وعنوانًا واضحًا.\n3. حرر مادة تملكها أو مرخصة باستخدام FFmpeg.\n4. راجع الصوت والترجمة والحقوق.\n5. النشر يحتاج ربط حسابك وأهلية المنصة.\nالمساعد لا يتصفح الترندات أو يولد فيديوهات الآن.":
    "Suggested content workflow:\n1. Choose an original topic instead of reuploading an unlicensed series.\n2. Write a short script and a clear title.\n3. Edit material you own or are licensed to use with FFmpeg.\n4. Review the audio, subtitles, and rights.\n5. Publishing requires connecting your account and meeting the platform’s eligibility requirements.\nThe assistant does not browse trends or generate videos right now.",
  "رتّب فكرتك قبل تنفيذها.": "Organize your idea before putting it into action.",
  "مساعد تخطيطي بقواعد محلية، غير متصل بنموذج AI. لا يقرأ أو يعدل كود الموقع ولا ينفذ إجراءات.":
    "A rule-based local planning assistant, not connected to an AI model. It does not read or modify the website’s code or perform actions.",
  "Tarezo · تخطيط محلي": "Tarezo · Local Planning",
  "اكتب فكرة مشروعك…": "Enter your project idea…",
  "حوّل الفكرة إلى مسار": "Turn the idea into a workflow",
  "رتّب خطوات المشروع في المحرر واحفظ الإصدار قبل طلب المراجعة.":
    "Organize the project steps in the editor and save the version before requesting a review.",
  "التوليد الفعلي يحتاج مزودًا": "Actual generation requires a provider",
  "عند ربط نموذج معتمد سنختبر الجودة والترخيص والتكلفة، دون وصول تلقائي للمال أو الكود.":
    "When we connect an approved model, we’ll test its quality, licensing, and cost, without automatic access to money or code.",
  "عرض الوكلاء": "View agents",
  "صناعة المحتوى": "Content Creation",
  "محتوى الأطفال": "Children’s Content",
  "تصميم الملابس": "Clothing Design",
  "بداية المسار": "Workflow Start",
  "طلب تشغيل يدوي": "Manual Execution Request",
  "بحث الفكرة": "Idea Research",
  "مصادر مملوكة أو مرخصة": "Owned or licensed sources",
  "إعداد مسودة للمراجعة": "Prepare a draft for review",
  "موافقتك أولًا": "Your approval first",
  "مراجعة التفاصيل والتكلفة": "Review the details and cost",
  "النشر والتوزيع": "Publishing and Distribution",
  "بانتظار ربط المنصة": "Waiting for platform connection",
  "دقيقة تغيّر يومك": "One minute can change your day",
  "محتوى تحفيزي أصلي قصير، من الفكرة إلى خطة النشر.":
    "Short, original motivational content, from idea to publishing plan.",
  "حكايات صغيرة": "Little Tales",
  "قصص آمنة للأطفال مع مراجعة بشرية قبل الإنتاج والنشر.":
    "Child-friendly stories with human review before production and publishing.",
  "مكتبة Tarezo": "Tarezo Library",
  "كتب وقصص رقمية أصلية جاهزة للتطوير خطوة بخطوة.":
    "Original digital books and stories, ready to develop step by step.",
  "استوديو الملابس": "Clothing Studio",
  "تصاميم أصلية للطباعة عند الطلب دون مخزون مسبق.":
    "Original print-on-demand designs with no inventory upfront.",
  "من فكرة إلى محتوى تحفيزي": "From idea to motivational content",
  "قصة أطفال من الخيال إلى المراجعة":
    "A children’s story from imagination to review",
  "إنشاء كتاب وخطة إطلاق": "Create a book and launch plan",
  "تصميم منتج للطباعة عند الطلب": "Design a print-on-demand product",
  "مراجعة مسار المحتوى التحفيزي": "Review the motivational content workflow",
  "فحص داخلي للمسار فقط. لا توليد بالذكاء الاصطناعي ولا نشر خارجي. الخطوة التالية ربط وكيل ومراجعة الحقوق.":
    "Internal workflow check only. No AI generation or external publishing. Next step: connect an agent and review rights.",
  "خطة قصة للأطفال": "Children’s story plan",
  "إنشاء قالب تحريري داخلي يحدد الفكرة والفئة العمرية ومراجعة السلامة؛ ليس قصة مولدة بالذكاء الاصطناعي.":
    "Create an internal editorial template that defines the idea, age group, and safety review; not an AI-generated story.",
  "قصة عن الصداقة واحترام الاختلاف للأطفال من 6 إلى 8 سنوات.":
    "A story about friendship and respecting differences for children ages 6 to 8.",
  "مخطط مجموعة ملابس": "Clothing collection plan",
  "إعداد قالب خطة داخلية لمنتج أصلي. لا إنشاء صور ولا رفع منتجات أو إنفاق.":
    "Set up an internal plan template for an original product. No image creation, product uploads, or spending.",
  "مجموعة ملابس بسيطة مستوحاة من الطبيعة، للطباعة عند الطلب.":
    "A simple nature-inspired apparel collection for print-on-demand.",
  "مساحة عملك جاهزة": "Your workspace is ready",
  "أضيفت قوالب توضيحية. جميع التكاملات الخارجية متوقفة حتى الربط.":
    "Sample templates have been added. All external integrations are disabled until connected.",
  "معرّف غير صالح": "Invalid ID",
  "معرّفات العقد يجب أن تكون فريدة": "Node IDs must be unique",
  "استخدم رقمًا دوليًا يبدأ بـ + أو اتركه فارغًا":
    "Use an international number starting with + or leave it blank",
  "وصلت مساحة العمل إلى الحد المسموح لهذه البيانات":
    "The workspace has reached the limit for this data",
  "الإيقاف الطارئ مفعّل؛ لا يمكن تنفيذ أو اعتماد هذا الطلب":
    "Emergency stop is enabled; this request cannot be executed or approved",
  "سير العمل غير موجود": "Workflow not found",
  "المشروع غير موجود": "Project not found",
  "أضيف المشروع «{0}» للتخطيط. لم يبدأ إنتاج أو نشر خارجي.":
    "Project “{0}” was added for planning. No production or external publishing has started.",
  "أضيف «{0}» كمسار يدوي غير مرتبط بتكاملات خارجية.":
    "“{0}” was added as a manual path with no external integrations.",
  "حُفظ سير العمل": "Workflow saved",
  "الإصدار {0} من «{1}». أُبطلت {2} موافقة معلّقة على الإصدار السابق.":
    "Version {0} of “{1}”. {2} pending approval(s) for the previous version were invalidated.",
  "فُعّل سير العمل": "Workflow activated",
  "أُوقف سير العمل": "Workflow stopped",
  "«{0}»: الإصدار {1}؛ أُبطلت {2} موافقة معلّقة. التفعيل لا يشغّل جدولة أو تكاملًا خارجيًا.":
    "“{0}”: version {1}; {2} pending approval(s) were invalidated. Activation does not start scheduling or external integrations.",
  "يوجد طلب مراجعة معلّق لهذا الإصدار من سير العمل":
    "A review request is already pending for this workflow version",
  "فحص داخلي: {0}": "Internal check: {0}",
  "طلب مراجعة لفحص بنية المسار محليًا فقط. لا توليد بالذكاء الاصطناعي ولا نشر أو إرسال أو إنفاق.":
    "Review request to check the path structure locally only. No AI generation, publishing, sending, or spending.",
  "طلب تشغيل للمراجعة": "Run request for review",
  "«{0}» — الإصدار {1}. لم يُنفّذ أي إجراء بعد.":
    "“{0}” — version {1}. No action has been taken yet.",
  "قالب مسودة: {0}": "Draft template: {0}",
  "إنشاء قالب تحريري داخلي بعد موافقتك فقط؛ مصدره template وليس نموذج ذكاء اصطناعي.":
    "Create an internal editorial template only after your approval; its source is template, not an AI model.",
  "طلب مسودة للمراجعة": "Draft request for review",
  "طلب «{0}» للمشروع «{1}». لم تُنشأ مسودة بعد.":
    "Request “{0}” for project “{1}”. No draft has been created yet.",
  "طلب الموافقة غير موجود": "Approval request not found",
  "هذا الطلب حُسم أو أصبح قديمًا؛ لا يمكن استهلاكه مرة أخرى":
    "This request has been resolved or is outdated; it cannot be used again",
  "رُفض الطلب": "Request rejected",
  "تغيّر إصدار المسار؛ أرسل طلب مراجعة جديدًا":
    "The path version has changed; submit a new review request",
  "لا توجد عقدة بداية": "No start node",
  "عقدة البداية موجودة": "Start node exists",
  "تحتاج عقدة مراجعة بشرية قبل أي إنتاج مستقبلي":
    "A human review node is required before any future production",
  "عقدة المراجعة موجودة": "Review node exists",
  "عقدة النشر غير متصلة ولم تُنفّذ":
    "Publish node is not connected and has not been executed",
  "لا توجد عقدة نشر": "No publish node",
  "اكتمل الفحص المحلي فقط": "Local check completed only",
  "«{0}» — الإصدار {1}، {2} عقدة. {3}. لا اتصال AI أو تنفيذ عقد خارجي أو إنفاق.":
    "“{0}” — version {1}, {2} nodes. {3}. No AI connection, external node execution, or spending.",
  "؛ ": "; ",
  "قالب تحريري داخلي — المصدر: template":
    "Internal Editorial Template — source: template",
  "هذا مخطط ثابت للمراجعة البشرية، وليس محتوى مولدًا بالذكاء الاصطناعي ولا مادة منشورة.":
    "This is a fixed outline for human review, not AI-generated content or published material.",
  "المشروع: {0}": "Project: {0}",
  "نوع المسودة: {0}": "Draft type: {0}",
  "موجز المالك: {0}": "Owner brief: {0}",
  "\n1. حدّد الفكرة الأصلية والجمهور والهدف.":
    "\n1. Define the original idea, audience, and goal.",
  "2. اكتب هيكل المحتوى والمسودة الأصلية يدويًا.":
    "2. Write the content outline and original draft manually.",
  "3. تحقّق من ملكية المصادر أو ترخيصها، وراجع الدقة واللغة.":
    "3. Verify source ownership or licensing, and review accuracy and language.",
  "4. راجع العمر المناسب وسلامة الأطفال والخصوصية مع شخص مختص قبل الإنتاج.":
    "4. Have a qualified person review age appropriateness, child safety, and privacy before production.",
  "4. راجع المحتوى والتصميم وحقوق الاستخدام بشريًا.":
    "4. Review the content, design, and usage rights manually.",
  "5. الإنتاج والنشر والإرسال خارج Tarezo غير متصلين في هذه النسخة، ويحتاجان إعدادًا وموافقة منفصلين.":
    "5. Production, publishing, and sending outside Tarezo are not connected in this version and require separate setup and approval.",
  "أُنشئ قالب داخلي": "Internal template created",
  "«{0}» — المصدر template؛ ليس توليد AI أو إنتاجًا أو نشرًا خارجيًا.":
    "“{0}” — source: template; not AI-generated, produced, or externally published.",
  "فُعّل الإيقاف الطارئ": "Emergency stop enabled",
  "رُفع الإيقاف الطارئ": "Emergency stop lifted",
  "الخادم يمنع طلبات التشغيل والمسودات والموافقات التنفيذية. لم تُرسل أوامر لأي نظام خارجي.":
    "The server blocks execution, draft, and operational approval requests. No commands were sent to any external system.",
  "يمكن طلب مراجعات جديدة؛ رفع الإيقاف لا ينفّذ الطلبات تلقائيًا.":
    "You can request new reviews; lifting the emergency stop does not execute requests automatically.",
  "حُفظت الإعدادات": "Settings saved",
  "الرقم والميزانية معلومات تخطيط فقط؛ لا اتصال واتساب أو إرسال أو تفويض إنفاق.":
    "The number and budget are planning information only; no WhatsApp connection, sending, or spending authorization.",
  "بلغت مساحة العمل حد الإصدارات": "Workspace version limit reached",
  "تجاوزت مساحة العمل حد التخزين لهذه النسخة":
    "Workspace storage limit for this version exceeded",
  "تعذّر الوصول إلى التخزين الدائم؛ لم يُرجع الخادم نجاحًا وهميًا":
    "Could not access persistent storage; the server did not return a false success message",
  "تعارضت تحديثات متزامنة؛ حدّث الصفحة وأعد المحاولة":
    "Concurrent updates conflicted; refresh the page and try again",
  "طلبات كثيرة؛ انتظر دقيقة قبل المحاولة مجددًا":
    "Too many requests; wait one minute before trying again",
  "هذه المساحة خاصة بمالك المشروع فقط":
    "This workspace is private to the project owner only",
  "تعذّر الوصول إلى إعدادات الأمان؛ أعد المحاولة":
    "Could not access security settings; try again",
  "يجب تسجيل الدخول أولًا": "You must log in first",
  "TOTP_REQUIRED: أدخل رمز المصادقة لفتح مساحة العمل":
    "TOTP_REQUIRED: Enter the authentication code to open the workspace",
  "محاولات كثيرة؛ انتظر دقيقة قبل المحاولة مجددًا":
    "Too many attempts; wait one minute before trying again",
  "أدخل رمزًا من ستة أرقام": "Enter a six-digit code",
  "الرمز غير صالح أو استُخدم سابقًا؛ استخدم رمزًا جديدًا":
    "The code is invalid or has already been used; use a new code",
  "المصادقة الثنائية غير مفعّلة": "Two-factor authentication is not enabled",
  "المصادقة الثنائية مفعّلة؛ عطّلها برمز صالح قبل تغيير المفتاح":
    "Two-factor authentication is enabled; disable it with a valid code before changing the key",
  "المصادقة الثنائية مفعّلة بالفعل":
    "Two-factor authentication is already enabled",
  "ابدأ إعدادًا جديدًا؛ انتهت صلاحية المفتاح المعلّق أو لم يبدأ الإعداد":
    "Start a new setup; the pending key has expired or setup has not started",
  "{0} خطوات": "{0} steps",
  "{0} فحص داخلي": "{0} internal checks",
  "{0} طلبات بانتظارك": "{0} requests waiting for you",
  "{0} · الإصدار {1}": "{0} · Version {1}",
  المساعد: "Assistant",
  "حدث خطأ غير متوقع.": "An unexpected error occurred.",
  "إعادة تحميل الصفحة": "Reload page",
  "الصفحة غير موجودة": "Page not found",
  "عذرًا، الصفحة التي تبحث عنها غير موجودة.":
    "Sorry, the page you are looking for does not exist.",
  "قد تكون نُقلت أو حُذفت.": "It may have been moved or deleted.",
  "العودة للرئيسية": "Go home",
  "أُلغي تسجيل الدخول.": "Sign-in was cancelled.",
  "طريقة تسجيل الدخول هذه غير متاحة في هذا الموقع.":
    "This sign-in method is not available on this site.",
  "تعذر تسجيل الدخول. حاول مرة أخرى.": "Sign-in failed. Please try again.",
  "لا يمكن تسجيل الدخول داخل هذه المعاينة. افتح المعاينة في علامة تبويب جديدة وسجّل الدخول هناك.":
    "This sign-in cannot open inside this preview. Open the preview in a new tab and sign in there.",
  "تسجيل دخول Manus غير مهيأ": "Manus login is not configured",
  "؛": ";",
  "1. حدّد الفكرة الأصلية والجمهور والهدف.":
    "1. Define the original idea, audience, and goal.",
  "مخطوط كتاب": "Book manuscript",
  "فتح محرر المخطوط": "Open manuscript editor",
  "{0} فصول": "{0} chapters",
  "العنوان الفرعي": "Subtitle",
  "عنوان فرعي يصف وعد الكتاب…": "A subtitle describing the book's promise…",
  "إضافة فصل": "Add chapter",
  "الفصل {0}": "Chapter {0}",
  "الفصل {0}: {1}": "Chapter {0}: {1}",
  "عنوان الفصل": "Chapter title",
  "نص الفصل": "Chapter text",
  "اكتب نص هذا الفصل بأسلوبك الخاص…": "Write this chapter in your own words…",
  "نقل الفصل لأعلى": "Move chapter up",
  "نقل الفصل لأسفل": "Move chapter down",
  "حذف الفصل": "Delete chapter",
  "حفظ المخطوط": "Save manuscript",
  "تنزيل Markdown": "Download Markdown",
  "تنزيل نصي": "Download text",
  "لديك تعديلات غير محفوظة": "You have unsaved changes",
  "الإيقاف الطارئ مفعّل؛ الحفظ محظور من الخادم حتى ترفعه من الإعدادات.":
    "Emergency stop is active; saving is blocked by the server until you disable it in Settings.",
  "هيكل تحريري قابل للتحرير داخل Tarezo — احفظ تعديلاتك هنا، ونزّل نسخة للمراجعة الخارجية. النص يحتاج كتابة بشرية كاملة قبل النشر.":
    "An editable structure inside Tarezo — save your edits here and download a copy for external review. The text still needs full human writing before publishing.",
  "مصدر هذا المخطوط: هيكل تحريري من موجز المالك (template) — يحتاج كتابة بشرية كاملة قبل النشر أو البيع.":
    "Source of this manuscript: an editorial structure from the owner's brief (template) — it needs complete human writing before publishing or selling.",
  "قائمة مراجعة قبل أي نشر:": "Pre-publishing checklist:",
  "- راجع كل فصل لغويًا وموضوعيًا، وأكمل النصوص الناقصة بأسلوبك الخاص.":
    "- Review every chapter for language and substance, and complete missing text in your own words.",
  "- تحقق من ملكية المصادر أو ترخيصها، ومن إفصاحات المنصة عن المحتوى المولّد عند انطباقها.":
    "- Verify ownership or licensing of sources, and any platform disclosure rules for generated content where applicable.",
  "- جهّز ملفًا نهائيًا (مثل PDF/EPUB) بعد اكتمال النص، ثم انشر يدويًا بعد التحقق من أهلية المنصة ووسيلة السحب.":
    "- Prepare a final file (such as PDF/EPUB) after the text is complete, then publish manually after verifying platform eligibility and payout method.",
  "لا يمكن حذف الفصل الأخير": "The last chapter cannot be deleted",
  "وصلت إلى حد 60 فصلًا لهذه النسخة.": "You have reached the 60-chapter limit for this version.",
  "حُفظ مخطوط الكتاب": "Book manuscript saved",
  "أُنشئ مخطوط كتاب": "Book manuscript created",
  "المخطوط غير موجود": "Manuscript not found",
  "هذا العنصر ليس مخطوط كتاب قابلًا للتحرير داخل Tarezo":
    "This item is not an editable book manuscript in Tarezo",
  "معرّفات الفصول يجب أن تكون فريدة": "Chapter IDs must be unique",
  "«{0}» — الإصدار {1}، {2} فصول. الحفظ محلي فقط؛ لا نشر أو بيع تلقائي.":
    "“{0}” — Version {1}, {2} chapters. Saved locally only; no automatic publishing or selling.",
  "«{0}» — هيكل تحريري قابل للتحرير من موجز المالك؛ يحتاج كتابة بشرية كاملة قبل النشر.":
    "“{0}” — an editable editorial structure from the owner's brief; it needs complete human writing before publishing.",
  "مخطط التوقيت": "Timing Planner",
  "جدول أسبوعي": "Weekly schedule",
  "ملف حالة": "State file",
  "التوقيت والنشر": "Timing & Publishing",
  "جدول أسبوعي واحد. قرار واحد.": "One weekly schedule. One decision.",
  "للفيديوهات التوقيت بالساعة لكل سوق مع ما يقابلها بتوقيت المغرب، وللكتب التوقيت بالموسم. الساعات التقديرية موسومة صراحة ولا تُخترع أرقام.":
    "For videos, timing is hourly for each market with the Morocco equivalent; for books, timing is seasonal. Estimated times are clearly labeled; no numbers are invented.",
  "جدول أسبوعي جديد": "New weekly schedule",
  "الموافقة على الدفعة الأسبوعية كاملة.": "Approval is for the full weekly batch.",
  "تحفظ الحزمة داخل Tarezo فقط. لا تُفتح حسابات ولا تُجدوَل منشورات تلقائيًا؛ أنت تنشر أو تجدول بنفسك من المنصات الرسمية.":
    "The batch is stored inside Tarezo only. No accounts are opened and nothing is scheduled automatically; you publish or schedule yourself on the official platforms.",
  "أسبوع يبدأ {0}": "Week starting {0}",
  "{0} عناصر": "{0} items",
  "ساعة السوق": "Market time",
  "بتوقيت المغرب": "Morocco time",
  "نوع المحتوى": "Content type",
  "موثوقية التوقيت": "Timing confidence",
  "حذف من الحزمة": "Remove from batch",
  "تقديري للتجربة": "Estimated for testing",
  "حذف هذا العنصر من الحزمة": "Remove this item from the batch",
  "قرار واحد على الحزمة كاملة: موافقة أو رفض أو حذف عناصر ثم الموافقة على المتبقي. لا جدولة خارجية من Tarezo؛ الجدولة تتم يدويًا بأدوات المنصات الرسمية.":
    "One decision on the full batch: approve, reject, or remove items then approve the rest. Tarezo does not schedule anything externally; scheduling is done manually with the platforms’ official tools.",
  "موافق على الحزمة": "Approve batch",
  "قرار الحزمة مسجل داخليًا فقط. لم يُنشر أو يُجدوَل أي شيء خارجيًا من هذا التطبيق.":
    "The batch decision is recorded internally only. Nothing was published or scheduled externally by this app.",
  "لا يوجد جدول أسبوعي بعد.": "No weekly schedule yet.",
  "أنشئ حزمة أسبوعية واحدة بعناصر اليوم والسوق والساعتين ونوع المحتوى، ثم وافق عليها أو ارفضها أو احذف عناصر منها.":
    "Create one weekly batch with day, market, both times, and content type for each item, then approve it, reject it, or remove items from it.",
  "إنشاء الجدول الأول": "Create the first schedule",
  "التقويم الموسمي للكتب على KDP": "Seasonal calendar for KDP books",
  "متى يكون الكتاب جاهزًا": "When the book must be ready",
  "السوق واللغة": "Market and language",
  "موسم دخول المدارس": "Back-to-school season",
  "جهّز الكتاب قبل 60 يومًا من ذروة الموسم": "Prepare the book 60 days before the season peak",
  "أمريكا — إنجليزية": "United States — English",
  "الكتاب الحالي: نشر تجريبي مبكر فور الجاهزية، ثم تحسين قبل الذروة.":
    "Current book: early trial publishing as soon as it is ready, then improvement before the peak.",
  رمضان: "Ramadan",
  "جهّز المحتوى قبل شهرين من رمضان": "Prepare content two months before Ramadan",
  "السعودية والإمارات والمغرب — عربية": "Saudi Arabia, the UAE, and Morocco — Arabic",
  "توقيت فيديوهات بالساعة لهذه الأسواق، وليس لكتب KDP الورقية.":
    "Hourly video timing for these markets, not for printed KDP books.",
  "الكريسماس والهدايا": "Christmas and gifts",
  "جهّز قبل 60 يومًا من نهاية نوفمبر": "Prepare 60 days before the end of November",
  "أمريكا وبريطانيا وألمانيا وفرنسا": "United States, United Kingdom, Germany, and France",
  "كتب إنجليزية وأوروبية حسب السوق واللغة.": "English and European books by market and language.",
  "الصيف والعطلات": "Summer and holidays",
  "جهّز قبل شهرين من بدء العطلة": "Prepare two months before the holiday starts",
  "أمريكا وأوروبا — حسب اللغة": "United States and Europe — by language",
  "محتوى عائلي وتعليمي خفيف يناسب وقت الفراغ.": "Light family and educational content suited to free time.",
  "قاعدة توقف الكتاب الحالي": "Current book stop rule",
  "أقل من 12 نسخة خلال 90 يومًا تعني عدم صنع كتاب عُسر ثانٍ. النشر التجريبي مبكر فور الجاهزية ثم التحسين قبل ذروة موسم المدارس.":
    "Fewer than 12 copies in 90 days means no second left-handed book. Trial-publish early once ready, then improve before the back-to-school peak.",
  "قانون المشروع": "Project rule",
  "حزمة واحدة بانتظار قرارك. املأ اليوم والسوق والساعتين ونوع المحتوى لكل عنصر، ووسم ما هو تقديري في خانة الموثوقية.":
    "One batch awaiting your decision. Fill in the day, market, both times, and content type for each item, and label estimates in the confidence field.",
  "عنوان الجدول": "Schedule title",
  "مثال: أسبوع إطلاق القناة الأولى": "Example: First channel launch week",
  "بداية الأسبوع": "Week start",
  "عنصر {0}": "Item {0}",
  "مثال: الاثنين": "Example: Monday",
  "مثال: أمريكا": "Example: United States",
  "مثال: فيديو تحفيزي قصير": "Example: Short motivational video",
  "مثال: تقديري للتجربة — يُقاس بعد النشر": "Example: Estimated for testing — measure after publishing",
  "إضافة عنصر": "Add item",
  "الجدول المقترح يُحفظ بحالة بانتظار موافقتك. لا جدولة ولا نشر خارجي من هذه الصفحة.":
    "The proposed schedule is saved as awaiting your decision. No scheduling or external publishing happens from this page.",
  "حفظ بانتظار القرار": "Save awaiting decision",
  "ملفات الحالة والتسليم بين الوكلاء": "Agent state files and handoffs",
  "ملفات حالة المهام": "Task state files",
  "ملف واحد لكل مهمة يوضح المرحلة والمكتمل والمتبقي والأخطاء والبدائل وحد المحاولات":
    "One file per task showing stage, completed work, remaining work, errors, backups, and attempt limits",
  "مهمة واحدة لوكيل واحد. البديل يكمل من نقطة التوقف.":
    "One task for one agent. The backup continues from the stopping point.",
  "Claude للتخطيط والنصوص والمراجعة، DeepSeek للكود والحسابات، Manus للتنفيذ والتصفح وبناء الملفات والموقع. النص المبدوء بـ [من Claude] أو [من DeepSeek] أو [من Manus] عمل جاهز لا يُعاد.":
    "Claude for planning, copy, and review; DeepSeek for code and calculations; Manus for execution, browsing, and building files and the site. Text starting with [From Claude], [From DeepSeek], or [From Manus] is finished colleague work and is not redone.",
  "ملف حالة جديد": "New state file",
  "أنشئ ملف حالة لأول مهمة كي يستطيع البديل إكمالها من نفس النقطة دون إعادة المكتمل.":
    "Create a state file for the first task so a backup can continue it from the same point without redoing completed work.",
  "إنشاء أول ملف حالة": "Create the first state file",
  "{0}/{1} محاولات": "{0}/{1} attempts",
  الأساسي: "Primary",
  "البديل الأول": "First backup",
  "البديل الثاني": "Second backup",
  "ما اكتمل": "Completed",
  "الملفات الناتجة": "Output files",
  "ما تبقى": "Remaining",
  "أخطاء سابقة": "Past errors",
  "لا شيء مسجل بعد.": "Nothing recorded yet.",
  "تحديث الملف": "Update file",
  "تحديث ملف حالة": "Update state file",
  "ملف واحد لكل مهمة: يكمل البديل من نفس النقطة دون إعادة ما اكتمل. الحفظ هنا توثيق داخلي فقط ولا يتصل بأي وكيل خارجي.":
    "One file per task: the backup continues from the same point without redoing completed work. Saving here is internal documentation only and does not connect to any external agent.",
  "رقم المهمة": "Task ID",
  "عنوان المهمة": "Task title",
  اللغة: "Language",
  المنصة: "Platform",
  "المرحلة الحالية": "Current stage",
  "مثال: كتابة المخطوط": "Example: Writing the manuscript",
  "الوكيل الأساسي": "Primary agent",
  "المحاولات المستعملة": "Attempts used",
  "الحد الأقصى للمحاولات": "Maximum attempts",
  "ما اكتمل — كل بند في سطر": "Completed — one item per line",
  "الملفات الناتجة — كل ملف في سطر": "Output files — one file per line",
  "ما تبقى — كل بند في سطر": "Remaining — one item per line",
  "أخطاء سابقة — كل خطأ في سطر": "Past errors — one error per line",
  "قرار مطلوب من المالك (اختياري)": "Owner decision needed (optional)",
  "عند نفاد المحاولات يتوقف العمل ويُرسل تقرير للمالك بدل استهلاك لا نهائي.":
    "When attempts run out, work stops and a report is sent to the owner instead of endless consumption.",
  "حفظ ملف الحالة": "Save state file",
  "دستور Tarezo ومستويات الأوامر": "Tarezo constitution and command levels",
  "قانون ثابت يلغي أي تفويض عام سابق": "A fixed rule that cancels any earlier blanket authorization",
  "أخضر — نفذ مباشرة": "Green — execute directly",
  "البحث والتحليل، تجهيز المسودات والجداول والتقارير، ترتيب الملفات، إصلاح الأخطاء البسيطة.":
    "Research and analysis, preparing drafts, schedules, and reports, organizing files, and fixing simple errors.",
  "أصفر — نفذ ثم أبلغ": "Yellow — execute then report",
  "تعديل بسيط على خطة معتمدة، تبديل أداة مجانية ببديلة مجانية، إعادة ترتيب أولويات أسبوع معتمد.":
    "Small change to an approved plan, swapping one free tool for another, or reprioritizing an approved week.",
  "أحمر — ممنوع دون «موافق»": "Red — forbidden without “approved”",
  "فتح حسابات أو تسجيل الدخول، طلب أو استخدام الهاتف أو Gmail أو كلمة السر أو OTP، نشر فعلي، تغيير سعر، حذف، إنفاق، مراسلة أي جهة باسم المالك.":
    "Opening accounts or signing in, requesting or using a phone, Gmail, password, or OTP code, actual publishing, price changes, deletion, spending, or contacting anyone in the owner’s name.",
  "لن تُسلَّم حسابات المالك أبدًا. النظام يجهز كل شيء، والمالك ينشر أو يجدول بنفسه من المنصات الرسمية فقط. رقم نجاح القناة الأولى المقترح لفتح الثانية: 1000 مشترك و100,000 مشاهدة عضوية و3 فيديوهات فوق 10,000 مشاهدة وصفر إنذارات خلال 90 يومًا وبعد 24 فيديو على الأقل.":
    "The owner’s accounts will never be handed over. The system prepares everything, and the owner publishes or schedules personally on the official platforms only. Proposed success threshold for the first channel before opening a second: 1,000 subscribers, 100,000 organic views, 3 videos over 10,000 views, and zero strikes within 90 days and after at least 24 videos.",
  "أُنشئ جدول أسبوعي مقترح": "Proposed weekly schedule created",
  "«{0}» — {1} عناصر بانتظار موافقتك على الحزمة كاملة. لم يُجدوَل أو يُنشر أي شيء خارجيًا.":
    "“{0}” — {1} items awaiting your decision on the full batch. Nothing has been scheduled or published externally.",
  "الجدول الأسبوعي غير موجود": "Weekly schedule not found",
  "هذا الجدول حُسم من قبل؛ لا يمكن استهلاكه مرة أخرى":
    "This schedule has already been decided; it cannot be used again",
  "عنصر محذوف غير موجود في هذا الجدول": "A removed item does not exist in this schedule",
  "لا يمكن اعتماد جدول بعد حذف كل عناصره؛ احذف الجدول كاملًا بالرفض":
    "A schedule cannot be approved after removing all its items; reject the whole schedule instead",
  "رُفض الجدول الأسبوعي": "Weekly schedule rejected",
  "«{0}» — {1} عناصر متبقية. لم يُجدوَل أي شيء خارجيًا.":
    "“{0}” — {1} items remaining. Nothing has been scheduled externally.",
  "اعُتمد الجدول الأسبوعي": "Weekly schedule approved",
  "«{0}» — {1} عناصر. الاعتماد مسجل داخليًا فقط؛ الجدولة تتم يدويًا بأدوات المنصات الرسمية.":
    "“{0}” — {1} items. Approval is recorded internally only; scheduling is done manually with the platforms’ official tools.",
  "أُنشئ ملف حالة مهمة": "Task state file created",
  "حُدّث ملف حالة مهمة": "Task state file updated",
  "المهمة {0} — المرحلة: {1}. المحاولات {2}/{3}.":
    "Task {0} — stage: {1}. Attempts {2}/{3}.",
  "ملف الحالة غير موجود": "State file not found",
  "رقم المهمة لا يتطابق مع ملف الحالة الموجود":
    "The task ID does not match the existing state file",
  "يوجد ملف حالة آخر بنفس رقم المهمة": "Another state file already uses this task ID",
  "معرّفات عناصر الجدول يجب أن تكون فريدة": "Schedule item IDs must be unique",
  "معرّفات العناصر المحذوفة يجب أن تكون فريدة": "Removed item IDs must be unique",
  "المحاولات المستعملة تتجاوز الحد الأقصى": "Attempts used exceed the maximum",
  "وقت غير صالح": "Invalid time",
  "تاريخ غير صالح": "Invalid date",
};

function savedLocale(): Locale {
  try {
    return typeof localStorage !== "undefined" &&
      localStorage.getItem("tarezo-language") === "en"
      ? "en"
      : "ar";
  } catch {
    return "ar";
  }
}
let locale: Locale = savedLocale();

export function getLocale(): Locale {
  return locale;
}
export function dateLocale(): string {
  return locale === "ar" ? "ar" : "en-US";
}

/** Select public UI language only; this never reads or writes workspace data. */
export function setLocale(language: Locale): void {
  locale = language === "en" ? "en" : "ar";
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }
}

/** Exact dictionary lookup, retaining the original Arabic or unknown user text. */
export function t(text: string, params?: TranslationParams): string {
  let result = text;
  if (locale === "en") {
    if (Object.hasOwn(english, text)) result = english[text];
    else {
      const trimmed = text.trim();
      if (Object.hasOwn(english, trimmed)) {
        result =
          text.slice(0, text.length - text.trimStart().length) +
          english[trimmed] +
          text.slice(text.trimEnd().length);
      }
    }
  }
  return params
    ? result.replace(/\{([\w]+)\}/g, (match, key: string) => {
        const value = (params as Record<string, string | number>)[key];
        return value === undefined ? match : String(value);
      })
    : result;
}

// Only these server-authored display templates may have variable fragments.
// Names, owner briefs and persisted workflow values are left intact.
const systemTemplates: string[] = [
  "أضيف المشروع «{0}» للتخطيط. لم يبدأ إنتاج أو نشر خارجي.",
  "أضيف «{0}» كمسار يدوي غير مرتبط بتكاملات خارجية.",
  "الإصدار {0} من «{1}». أُبطلت {2} موافقة معلّقة على الإصدار السابق.",
  "«{0}»: الإصدار {1}؛ أُبطلت {2} موافقة معلّقة. التفعيل لا يشغّل جدولة أو تكاملًا خارجيًا.",
  "فحص داخلي: {0}",
  "«{0}» — الإصدار {1}. لم يُنفّذ أي إجراء بعد.",
  "قالب مسودة: {0}",
  "طلب «{0}» للمشروع «{1}». لم تُنشأ مسودة بعد.",
  "«{0}» — الإصدار {1}، {2} عقدة. {3}. لا اتصال AI أو تنفيذ عقد خارجي أو إنفاق.",
  "المشروع: {0}",
  "نوع المسودة: {0}",
  "موجز المالك: {0}",
  "«{0}» — المصدر template؛ ليس توليد AI أو إنتاجًا أو نشرًا خارجيًا.",
  "«{0}» — الإصدار {1}، {2} فصول. الحفظ محلي فقط؛ لا نشر أو بيع تلقائي.",
  "«{0}» — هيكل تحريري قابل للتحرير من موجز المالك؛ يحتاج كتابة بشرية كاملة قبل النشر.",
  "«{0}» — {1} عناصر بانتظار موافقتك على الحزمة كاملة. لم يُجدوَل أو يُنشر أي شيء خارجيًا.",
  "«{0}» — {1} عناصر متبقية. لم يُجدوَل أي شيء خارجيًا.",
  "«{0}» — {1} عناصر. الاعتماد مسجل داخليًا فقط؛ الجدولة تتم يدويًا بأدوات المنصات الرسمية.",
  "المهمة {0} — المرحلة: {1}. المحاولات {2}/{3}.",
  "«{0}» — الإصدار {1}، {2} عقدة. {3}. سُجل التنفيذ في سير العمل. لا اتصال AI أو تنفيذ خارجي أو نشر أو إنفاق.",
  "نجح اختبار التوليد الصغير مع {0}. لم نحتفظ بالنص المُولّد.",
  "رفض {0} المفتاح؛ راجع المفتاح المحفوظ.",
  "رفض المزود الطلب برمز 402؛ قد يرتبط ذلك برصيد أو قيد حساب. لم نعرض تفاصيل الرد.",
  "رفض {0} الطلب بسبب صلاحية أو قيد وصول.",
  "لم يجد {0} الموديل أو المسار المطلوب؛ راجع معرّف الموديل في الإعدادات.",
  "رفض {0} الطلب بسبب حدّ الاستخدام؛ لم تتم إعادة المحاولة.",
  "فشل طلب {0} برمز HTTP {1}. لم نعرض جسم الرد.",
  "أعاد {0} ردًا غير مفهوم؛ لم نعتبر الاختبار ناجحًا.",
  "وصل رد ناجح من {0} لكن لم يظهر نص توليد صالح؛ لم نعتبر الاختبار ناجحًا.",
  "تعذر الاتصال بـ{0} أو انتهت مهلة الاختبار. لم تتم إعادة المحاولة.",
  "لا يوجد مفتاح مشفّر محفوظ لـ{0}. احفظ المفتاح أولًا.",
];
const patterns = systemTemplates.map(template => {
  const keys: string[] = [];
  const source = template
    .split(/(\{\d+\})/g)
    .map(part => {
      if (/^\{\d+\}$/.test(part)) {
        keys.push(part.slice(1, -1));
        return "([\\s\\S]*?)";
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return { template, keys, expression: new RegExp(`^${source}$`) };
});

/** Use only for server-authored activity, approval, and template display copy. */
export function tSystem(text: string): string {
  if (locale === "ar") return text;
  const exact = t(text);
  if (exact !== text) return exact;
  for (const pattern of patterns) {
    const match = pattern.expression.exec(text);
    if (match) {
      const params: Record<string, string> = {};
      pattern.keys.forEach((key, index) => {
        const fragment = match[index + 1];
        // Owner briefs are content, not UI; do not reinterpret them.
        if (pattern.template === "موجز المالك: {0}") params[key] = fragment;
        else {
          const notes = fragment.split("؛ ");
          params[key] =
            notes.length > 1 && notes.every(note => t(note) !== note)
              ? notes.map(note => t(note)).join("; ")
              : t(fragment);
        }
      });
      return t(pattern.template, params);
    }
  }
  // Zod validation errors contain structured, server-authored messages.
  if (text.trimStart().startsWith("[")) {
    try {
      const issues: unknown = JSON.parse(text);
      if (
        Array.isArray(issues) &&
        issues.length > 0 &&
        issues.every(
          issue =>
            issue &&
            typeof issue === "object" &&
            typeof issue.message === "string" &&
            typeof issue.code === "string"
        )
      ) {
        return issues.map(issue => t(issue.message)).join("\n");
      }
    } catch {}
  }
  // Internal editorial templates have static instructions and untouched owner briefs.
  if (text.includes("\n"))
    return text
      .split("\n")
      .map(line => tSystem(line))
      .join("\n");
  return text;
}
