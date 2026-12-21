<div align="center">

# 🤝 دليل المساهمة | Contributing Guide
### منصة **EchoLingua | إيكو لينغوا**
**تحت إشراف: المعلم ماجد | Supervised by: Teacher Majed**

[العربية](#-العربية) • [English](#-english)

</div>

---

## 🇸🇦 العربية

شكراً لرغبتك في المساهمة في تطوير منصة **EchoLingua** المجانية ومفتوحة المصدر! نرحب بمساهمات المعلمين، اللغويين، والمطورين لإثراء المحتوى التعليمي وإضافة لغات ولهجات جديدة.

> **ملاحظة:** تتم مراجعة واعتماد جميع المساهمات والطلبات (Pull Requests) قبل دمجها تحت إشراف **المعلم ماجد**.

### 📌 كيف يمكنك المساهمة؟
1. **إضافة دروس أو وحدات جديدة** لمستويات اللغة الإنجليزية (`A1 – C2`).
2. **تحسين وتدقيق المحتوى** (تصحيح خطأ إملائي، تحسين ترجمة، إضافة مثال مسموع أو ملاحظة نطق).
3. **إضافة لهجة جديدة** للغة موجودة (على غرار دعمنا للإنجليزية الأمريكية `en-US` والبريطانية `en-GB`).
4. **إضافة لغة جديدة بالكامل** (مثل الفرنسية `fr` أو الإسبانية `es`).
5. **إضافة صور تعليمية جديدة** واضحة ومضغوطة (`WebP`).

---

### 📂 قواعد تنظيم الملفات والمحتوى
للحفاظ على سرعة الموقع وقابليته للتوسع دون كسر واجهة المستخدم، يُرجى الالتزام بالتالي:
* **فصل المحتوى عن الواجهة:** تُضاف جميع الدروس والكلمات داخل ملفات `JSON` ضمن مجلد اللغة المختص (`data/<code>/`).
* **الصور المشتركة:** توضع الصور التعليمية في المجلد الموحد `media/images/` بصيغة `WebP` خفيفة، وبأسماء إنجليزية واضحة (مثل `water_glass.webp`) ليُعاد استخدامها بين جميع اللغات دون تكرار.
* **الحيادية والوضوح:** يجب أن تكون الصور التعليمية لائقة، واضحة، ومناسبة لجميع الأعمار.
* **حقوق الملكية:** تأكد أن الصور أو النصوص المضافة خالية من حقوق النشر أو من إنتاجك الشخصي.

---

### 🌍 خطوات إضافة لغة أو لهجة جديدة
1. افتح ملف `data/languages.json` وأضف بيانات اللغة الجديدة (الاسم، الرمز مثل `fr`، اللهجات المتاحة مثل `fr-FR`).
2. أنشئ مجلداً جديداً باسم رمز اللغة داخل `data/` (مثال: `data/fr/`).
3. انسخ هيكل الوحدات من مجلد اللغة الإنجليزية (`data/en/`) وابدأ بتعبئة ملفات `JSON` بمحتوى اللغة الجديدة.
4. عند الحاجة لتمييز **لهجتين** لنفس اللغة (مثل `en-US` و`en-GB`)، يُكتب الفارق داخل نفس الوحدة في حقل ملاحظات النطق أو الإملاء بدلاً من تكرار الوحدة بالكامل.

---

### 🚀 طريقة إرسال مساهمتك (Pull Request)
1. قم بعمل **Fork** للمستودع إلى حسابك على GitHub.
2. أنشئ فرعاً جديداً (Branch) بوصف واضح (مثال: `add-a1-unit2` أو `add-french-a1`).
3. نفّذ تعديلاتك والتزم بتنسيق ملفات `JSON` الصحيح.
4. أرسل **Pull Request** مع وصف مختصر لما أضفته أو عدّلته.
5. سيقوم **المعلم ماجد** بمراجعة المساهمة والموافقة عليها أو اقتراح تعديلات بسيطة قبل الدمج.

---

## 🇬🇧 English

Thank you for your interest in contributing to **EchoLingua**! We welcome teachers, linguists, and developers to help enrich our open-source audio-visual learning platform and expand it to new languages and dialects.

> **Note:** All submissions and Pull Requests are reviewed and approved under the supervision of **Teacher Majed**.

### 📌 Ways to Contribute
1. **Add new lessons or units** across English proficiency levels (`A1 – C2`).
2. **Proofread & improve content** (fix typos, refine translations, add pronunciation tips or example sentences).
3. **Add a new dialect** to an existing language (following the `en-US` / `en-GB` model).
4. **Introduce a brand-new language** (e.g., French `fr`, Spanish `es`).
5. **Contribute clear visual assets** compressed in `WebP` format.

---

### 📂 Content & Asset Guidelines
To keep the platform fast, modular, and easy to scale:
* **Data Separation:** All lessons, vocabulary, and lab exercises live in `JSON` files inside their respective language folder (`data/<code>/`).
* **Shared Images:** Place all educational images in `media/images/` as lightweight `WebP` files with descriptive lowercase English filenames (e.g., `water_glass.webp`) so they can be reused across all languages.
* **Appropriateness & Clarity:** Images must be clean, family-friendly, and clearly represent the word.
* **Licensing:** Only submit original or copyright-free/open-licensed content.

---

### 🌍 How to Add a New Language or Dialect
1. Register the new language inside `data/languages.json` (name, code such as `fr`, and supported dialects such as `fr-FR`).
2. Create a matching folder inside `data/` (e.g., `data/fr/`).
3. Copy the unit structure from `data/en/` and populate the `JSON` files with your new language's content.
4. For **dialect variations** within the same language (like `en-US` vs. `en-GB`), add dialect notes inside the existing lesson entries instead of duplicating entire units.

---

### 🚀 Submitting a Pull Request
1. **Fork** this repository to your GitHub account.
2. Create a descriptive **Branch** (e.g., `add-a1-unit2` or `add-spanish-basics`).
3. Make your changes and ensure all `JSON` files are valid and cleanly formatted.
4. Open a **Pull Request** briefly describing what you added or fixed.
5. **Teacher Majed** will review your contribution and merge it once approved.

---

<div align="center">

**جميع الحقوق محفوظة © 2026 | المعلم ماجد (Teacher Majed)**

</div>