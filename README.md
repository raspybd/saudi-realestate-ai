# محلل العقارات السعودية بالذكاء الاصطناعي 🏠

**Saudi Real Estate AI Analyzer** — لوحة تحليل تفاعلية لسوق العقارات السعودي (2020–2025) مع تنبؤات 2026 مبنية على نموذج Ensemble AI.

---

## 🌐 العرض المباشر

**https://lawyerxyz.xyz**

يعمل عبر GitHub Pages مع دومين مخصص. كل `git push` إلى `main` يُحدّث الموقع تلقائياً.

---

## 🗺️ تفعيل الخريطة (Google Maps)

1. أنشئ مشروعاً في [Google Cloud Console](https://console.cloud.google.com/)
2. فعّل **Maps JavaScript API**
3. أنشئ **API Key** وقيّده على `lawyerxyz.xyz`
4. أضف المفتاح في GitHub: **Settings → Secrets → Actions → `VITE_GOOGLE_MAPS_API_KEY`**
5. أعد تشغيل workflow النشر (أو ادفع commit جديد)

محلياً: انسخ `.env.example` إلى `.env` وضع المفتاح فيه.

---

## 📊 ما يقدمه التطبيق

| الصفحة | المحتوى |
|--------|---------|
| **لوحة التحكم** | مؤشرات السوق الكلية، اتجاهات الأسعار، توزيع الصفقات |
| **اتجاهات الأسعار** | تحليل زمني للأسعار حسب المنطقة ونوع العقار |
| **تحليل المناطق** | خريطة حرارية تفاعلية (Google Maps) + مقارنة 13 منطقة |
| **التنبؤات 2026** | حاسبة تقدير السعر التفاعلية + تنبؤات AI لجميع المناطق |
| **مصادر البيانات** | توثيق كامل للبيانات والنموذج المستخدم |

---

## 🗂️ مصادر البيانات

البيانات مجمّعة من مستودع **[Saudi-Real-Estate-Data](https://github.com/civillizard/Saudi-Real-Estate-Data)** الذي يحتوي على:

- **وزارة العدل (MOJ)** — 945,861 صفقة عقارية (2020–2025)
- **الهيئة العامة للعقار (REGA)** — مؤشرات الإيجار
- **الهيئة العامة للإحصاء (GASTAT)** — الرقم القياسي لأسعار العقارات

---

## 🤖 نموذج الذكاء الاصطناعي

| المعيار | القيمة |
|---------|--------|
| النموذج | Ensemble (XGBoost + LightGBM) |
| بيانات التدريب | 755,387 صفقة |
| بيانات الاختبار | 188,847 صفقة |
| معامل التحديد R² | 0.736 |
| متوسط الخطأ MAE | 560 ريال/م² |
| عدد المميزات | 15 ميزة |

---

## 🚀 تشغيل المشروع محلياً

```bash
# 1. استنساخ المستودع
git clone https://github.com/raspybd/saudi-realestate-ai.git
cd saudi-realestate-ai

# 2. تثبيت الاعتماديات
pnpm install

# 3. تشغيل خادم التطوير
pnpm dev
```

ثم افتح المتصفح على: `http://localhost:3000`

---

## 🏗️ التقنيات المستخدمة

- **React 19** + **TypeScript**
- **Tailwind CSS 4** + **shadcn/ui**
- **Recharts** — المخططات والرسوم البيانية
- **Google Maps API** — الخريطة الحرارية التفاعلية
- **Vite 7** — أداة البناء

---

## 📁 هيكل المشروع

```
saudi-realestate-ai/
├── client/
│   ├── src/
│   │   ├── pages/          # صفحات التطبيق
│   │   │   ├── Home.tsx        # لوحة التحكم
│   │   │   ├── Trends.tsx      # اتجاهات الأسعار
│   │   │   ├── Regions.tsx     # تحليل المناطق + الخريطة
│   │   │   ├── Predictions.tsx # التنبؤات + الحاسبة
│   │   │   └── DataSources.tsx # مصادر البيانات
│   │   ├── components/     # المكونات القابلة لإعادة الاستخدام
│   │   ├── hooks/          # React Hooks
│   │   └── index.css       # التصميم العام
│   └── index.html
├── package.json
└── vite.config.ts
```

---

## 📄 الترخيص

هذا المشروع مفتوح المصدر. البيانات المستخدمة من مصادر حكومية رسمية — راجع [DISCLAIMER](https://github.com/civillizard/Saudi-Real-Estate-Data/blob/main/DISCLAIMER.md) الخاص بمستودع البيانات.
