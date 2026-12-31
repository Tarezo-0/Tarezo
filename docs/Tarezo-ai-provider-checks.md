# فحوص مفاتيح مزودي الذكاء الاصطناعي

تستخدم بطاقات الربط فحوص HTTP `GET` للقراءة فقط. لا تُنشئ طلب توليد، ولا تثبت أهلية التوليد أو صلاحية موديل بعينه. تحفظ المفاتيح مشفرة في الخادم وتُرسل إلى المزود في ترويسة HTTP؛ لا تُدرج في عنوان URL أو في رسائل الخطأ.

| المزود | إنشاء المفتاح | طلب الفحص | طريقة المصادقة |
|---|---|---|---|
| Gemini | https://aistudio.google.com/apikey | `GET https://generativelanguage.googleapis.com/v1beta/models` | `x-goog-api-key` |
| OpenAI | https://platform.openai.com/api-keys | `GET https://api.openai.com/v1/models` | `Authorization: Bearer` |
| Groq | https://console.groq.com/keys | `GET https://api.groq.com/openai/v1/models` | `Authorization: Bearer` |
| OpenRouter | https://openrouter.ai/keys | `GET https://openrouter.ai/api/v1/key` | `Authorization: Bearer` |
| DeepSeek | https://platform.deepseek.com/api_keys | `GET https://api.deepseek.com/models` | `Authorization: Bearer` |

## حدود ما يثبته الفحص

النجاح يثبت فقط قبول المفتاح لطلب القراءة المحدد وقت الفحص. لا يعني أن توليد النص مسموح أو أن معرف موديل بعينه متاح. يعرض التطبيق أخطاء المصادقة والصلاحيات ومعدل الطلبات دون كشف جسم رد المزود أو السر.

## الوثائق الرسمية

- Gemini: https://ai.google.dev/gemini-api/docs/api-key ؛ https://ai.google.dev/api/rest/v1beta/models/list
- OpenAI: https://developers.openai.com/api/reference/resources/models/methods/list/ ؛ https://developers.openai.com/api/docs/guides/api-keys
- Groq: https://console.groq.com/docs/models ؛ https://console.groq.com/docs/api-reference
- OpenRouter: https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key ؛ https://openrouter.ai/docs/api_reference/authentication
- DeepSeek: https://api-docs.deepseek.com/api/list-models/ ؛ https://api-docs.deepseek.com/quick_start/error_codes/
