# فحوص مفاتيح مزودي الذكاء الاصطناعي

يستخدم زر «فحص» فحوص HTTP `GET` للقراءة فقط، أما زر «اختبار توليد صغير» فيرسل طلب توليد واحدًا فقط بعد تأكيد المالك؛ قد يستهلك قدرًا بسيطًا من رصيد المزود. لا توجد إعادة محاولة تلقائية. تحفظ المفاتيح مشفرة في الخادم وتُرسل إلى المزود في ترويسة HTTP؛ لا تُدرج في عنوان URL أو في رسائل الخطأ. لا يُعاد نص التوليد للواجهة ولا يُحفظ.

| المزود | إنشاء المفتاح | طلب الفحص | طريقة المصادقة |
|---|---|---|---|
| Gemini | https://aistudio.google.com/apikey | `GET https://generativelanguage.googleapis.com/v1beta/models` | `x-goog-api-key` |
| OpenAI | https://platform.openai.com/api-keys | `GET https://api.openai.com/v1/models` | `Authorization: Bearer` |
| Groq | https://console.groq.com/keys | `GET https://api.groq.com/openai/v1/models` | `Authorization: Bearer` |
| OpenRouter | https://openrouter.ai/keys | `GET https://openrouter.ai/api/v1/key` | `Authorization: Bearer` |
| DeepSeek | https://platform.deepseek.com/api_keys | `GET https://api.deepseek.com/models` | `Authorization: Bearer` |

## حدود ما يثبته الفحص

النجاح يثبت فقط قبول المفتاح لطلب القراءة المحدد وقت الفحص. لا يعني أن توليد النص مسموح أو أن معرف موديل بعينه متاح. يعرض التطبيق أخطاء المصادقة والصلاحيات ومعدل الطلبات دون كشف جسم رد المزود أو السر.

## اختبار توليد يدوي صغير

يختار المالك مهمة (سيناريو Pip Post أو الكتب أو المهام السريعة). يقرأ الخادم مسار المهمة المحفوظ في مساحة العمل ويستخدم الموديل الأساسي أو الاحتياطي إذا كان المزود في البطاقة مطابقًا له؛ لا يقبل معرّف موديل من العميل. إذا لم يكن المزود مربوطًا بالمهمة أو لم يُحفظ معرّف موديل أو مفتاح، لا يُرسل طلب خارجي. الإيقاف الطارئ يمنع الطلب قبل فك المفتاح أو الاتصال.

الطلب ثابت وقصير («Reply with one word: OK.»)، بحد إخراج 16 رمزًا على كل واجهة، وزمن انتظار أقصاه 10 ثوانٍ. لا تُخزّن الاستجابة. النجاح يتطلب نصًا فعليًا غير فارغ في بنية الاستجابة المتوقعة؛ لا يكفي HTTP 200 وحده. تُعرض قيمة الموديل فقط إذا أبلغ بها المزود في حقل الاستجابة؛ إذا لم يرسلها، لا يخمّن التطبيق اسمًا من الإعدادات.

| المزود | نقطة التوليد | حد الإخراج | نص الاستجابة | الموديل المبلغ به في الاستجابة |
|---|---|---|---|---|
| Gemini | `POST /v1beta/models/{model}:generateContent` | `generationConfig.maxOutputTokens: 16` | `candidates[].content.parts[].text` | `modelVersion` (معرف إصدار الاستجابة) |
| OpenAI | `POST /v1/responses` | `max_output_tokens: 16` | عنصر `output_text` ضمن `output[].content[]` | `model` إذا أعاده الرد؛ لا توثق المصادر المذكورة أنه إصدار محلول مغاير للطلب |
| Groq | `POST /openai/v1/chat/completions` | `max_completion_tokens: 16` | `choices[0].message.content` | `model` كما تعرّفه الاستجابة؛ لا يدّعي التطبيق أنه إصدار خلفي مغاير للطلب |
| OpenRouter | `POST /api/v1/chat/completions` | `max_tokens: 16` | `choices[0].message.content` | `model`؛ توثق Quickstart أنه قد يبيّن النسخة التي خدمت الطلب |
| DeepSeek | `POST /chat/completions` | `max_tokens: 16` | `choices[0].message.content` | `model` كما تعرّفه الاستجابة؛ لا يدّعي التطبيق أنه إصدار خلفي مغاير للطلب |

تُصاغ رسائل الفشل من رمز HTTP أو نوع الرد فقط، ولا تُعرض استجابة المزود الخام أو النص الذي ولّده. رمز 429 لا يعيد الطلب تلقائيًا. تفاصيل الرصيد أو معنى رموز HTTP تختلف باختلاف المزود؛ رسالة 402 احتمالية عامة وليست تشخيصًا مؤكدًا.

## الوثائق الرسمية

- Gemini: https://ai.google.dev/gemini-api/docs/api-key ؛ https://ai.google.dev/api/rest/v1beta/models/list
- OpenAI: https://developers.openai.com/api/reference/resources/models/methods/list/ ؛ https://developers.openai.com/api/docs/guides/api-keys
- Groq: https://console.groq.com/docs/models ؛ https://console.groq.com/docs/api-reference
- OpenRouter: https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key ؛ https://openrouter.ai/docs/api_reference/authentication
- DeepSeek: https://api-docs.deepseek.com/api/list-models/ ؛ https://api-docs.deepseek.com/quick_start/error_codes/

### وثائق واجهات التوليد

- Gemini: https://ai.google.dev/api/generate-content ؛ https://ai.google.dev/gemini-api/docs/api-key ؛ https://ai.google.dev/gemini-api/docs/text-generation ؛ https://ai.google.dev/gemini-api/docs/api-errors
- OpenAI: https://platform.openai.com/docs/api-reference/responses/create ؛ https://platform.openai.com/docs/api-reference/authentication ؛ https://platform.openai.com/docs/guides/text-generation ؛ https://platform.openai.com/docs/guides/error-codes
- Groq: https://console.groq.com/docs/api-reference#chat-create ؛ https://console.groq.com/docs/quickstart ؛ https://console.groq.com/docs/errors
- OpenRouter: https://openrouter.ai/docs/api-reference/chat-completion ؛ https://openrouter.ai/docs/api-reference/errors ؛ https://openrouter.ai/docs/quickstart
- DeepSeek: https://api-docs.deepseek.com/ ؛ https://api-docs.deepseek.com/api/create-chat-completion/ ؛ https://api-docs.deepseek.com/quick_start/error_codes/
