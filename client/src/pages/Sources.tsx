/* ═══════════════════════════════════════════════════════════
   صفحة مصادر البيانات — Digital Sands Design
   ═══════════════════════════════════════════════════════════ */

import { ExternalLink, Database, FileText, TrendingUp } from 'lucide-react';

const sources = [
  {
    id: 'moj',
    name: 'وزارة العدل — البورصة العقارية',
    nameEn: 'Ministry of Justice — Real Estate Exchange',
    url: 'https://srem.moj.gov.sa/',
    badge: 'MOJ',
    badgeClass: 'source-badge-moj',
    icon: FileText,
    color: '#1B3A5C',
    description: 'بيانات الصفقات العقارية الفعلية المسجلة لدى وزارة العدل. تشمل المبيعات والإيجارات والرهون العقارية.',
    data_type: 'صفقات المبيعات الفعلية',
    coverage: '2020 – 2025',
    records: '945,861 صفقة',
    fields: ['المنطقة', 'المدينة', 'الحي', 'السعر', 'المساحة', 'نوع العقار', 'التاريخ'],
    update_freq: 'ربعي',
    access: 'مفتوح',
  },
  {
    id: 'rega',
    name: 'الهيئة العامة للعقار — مؤشرات الإيجار',
    nameEn: 'Real Estate General Authority — Rental Indicators',
    url: 'https://rega.gov.sa/',
    badge: 'REGA',
    badgeClass: 'source-badge-rega',
    icon: Database,
    color: '#C9A84C',
    description: 'مؤشرات الإيجار العقاري لجميع مناطق المملكة. تشمل متوسطات الإيجار حسب نوع الوحدة والمدينة.',
    data_type: 'مؤشرات الإيجار',
    coverage: '2019 – 2024',
    records: '19,954 مؤشر',
    fields: ['المنطقة', 'المدينة', 'نوع العقار', 'متوسط الإيجار', 'عدد العقود'],
    update_freq: 'ربعي',
    access: 'مفتوح',
  },
  {
    id: 'gastat',
    name: 'الهيئة العامة للإحصاء — الرقم القياسي للعقار',
    nameEn: 'GASTAT — Real Estate Price Index (REPI)',
    url: 'https://www.stats.gov.sa/',
    badge: 'GASTAT',
    badgeClass: 'source-badge-gastat',
    icon: TrendingUp,
    color: '#2D7A4F',
    description: 'الرقم القياسي لأسعار العقارات (REPI) الصادر عن الهيئة العامة للإحصاء. يقيس التغيرات في أسعار العقارات السكنية والتجارية.',
    data_type: 'الرقم القياسي للأسعار',
    coverage: '2023 – 2025',
    records: '6,509 مؤشر',
    fields: ['المنطقة', 'الفترة', 'الرقم القياسي', 'نسبة التغير السنوي', 'نسبة التغير الربعي'],
    update_freq: 'ربعي',
    access: 'مفتوح',
  },
];

const modelInfo = {
  name: 'Ensemble AI (XGBoost + LightGBM)',
  r2: '0.736',
  mae: '560 ريال/م²',
  mape: '53.9%',
  training_size: '755,387 صفقة',
  test_size: '188,847 صفقة',
  features: 15,
  features_list: [
    'المساحة (م²)', 'Log المساحة', 'جذر المساحة', 'فئة المساحة',
    'ترميز المنطقة (Target Encoding)', 'ترميز المدينة', 'ترميز الحي',
    'نوع العقار', 'سكني/تجاري', 'السنة', 'الربع',
    'متوسط سعر المنطقة × السنة', 'متوسط سعر المدينة × السنة',
    'متوسط سعر الحي × السنة', 'المساحة × السنة',
  ],
};

export default function Sources() {
  return (
    <div className="space-y-8 animate-card-enter">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'oklch(0.18 0.04 240)' }}>
          مصادر البيانات
        </h1>
        <p className="text-sm text-muted-foreground">
          جميع البيانات مصدرها جهات حكومية رسمية في المملكة العربية السعودية
        </p>
        <hr className="gold-divider mt-3" />
      </div>

      {/* بطاقات المصادر */}
      <div className="space-y-5">
        {sources.map((source, i) => {
          const Icon = source.icon;
          return (
            <div
              key={source.id}
              className="kpi-card animate-card-enter"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg" style={{ background: `${source.color}15` }}>
                    <Icon size={20} style={{ color: source.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-base">{source.name}</h2>
                      <span className={`source-badge ${source.badgeClass}`}>{source.badge}</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">{source.nameEn}</div>
                  </div>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors hover:bg-muted"
                  style={{ borderColor: source.color, color: source.color }}
                >
                  <ExternalLink size={12} />
                  <span>زيارة الموقع</span>
                </a>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{source.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'نوع البيانات', value: source.data_type },
                  { label: 'التغطية الزمنية', value: source.coverage },
                  { label: 'حجم البيانات', value: source.records },
                  { label: 'تكرار التحديث', value: source.update_freq },
                ].map(item => (
                  <div key={item.label} className="rounded-lg p-3" style={{ background: 'oklch(0.94 0.01 80)' }}>
                    <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                    <div className="text-sm font-semibold font-mono">{item.value}</div>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-2">الحقول المستخدمة:</div>
                <div className="flex flex-wrap gap-1.5">
                  {source.fields.map(field => (
                    <span key={field} className="text-xs px-2 py-0.5 rounded-sm font-mono"
                          style={{ background: `${source.color}12`, color: source.color }}>
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* معلومات النموذج */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg" style={{ background: 'oklch(0.72 0.12 75 / 0.15)' }}>
            <TrendingUp size={20} style={{ color: 'oklch(0.55 0.1 75)' }} />
          </div>
          <div>
            <h2 className="font-bold text-base">{modelInfo.name}</h2>
            <div className="text-xs text-muted-foreground font-mono">نموذج التنبؤ بأسعار العقارات</div>
          </div>
          <span className="source-badge source-badge-rega mr-auto">AI Model</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'معامل التحديد R²', value: modelInfo.r2 },
            { label: 'متوسط الخطأ MAE', value: modelInfo.mae },
            { label: 'نسبة الخطأ MAPE', value: modelInfo.mape },
            { label: 'عدد المميزات', value: `${modelInfo.features} ميزة` },
          ].map(item => (
            <div key={item.label} className="rounded-lg p-3" style={{ background: 'oklch(0.94 0.01 80)' }}>
              <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
              <div className="text-sm font-bold font-mono" style={{ color: 'oklch(0.28 0.07 240)' }}>{item.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="rounded-lg p-3" style={{ background: 'oklch(0.94 0.01 80)' }}>
            <div className="text-xs text-muted-foreground mb-1">بيانات التدريب</div>
            <div className="text-sm font-semibold font-mono">{modelInfo.training_size}</div>
          </div>
          <div className="rounded-lg p-3" style={{ background: 'oklch(0.94 0.01 80)' }}>
            <div className="text-xs text-muted-foreground mb-1">بيانات الاختبار</div>
            <div className="text-sm font-semibold font-mono">{modelInfo.test_size}</div>
          </div>
        </div>

        <div>
          <div className="text-xs text-muted-foreground mb-2">المميزات المستخدمة في النموذج:</div>
          <div className="flex flex-wrap gap-1.5">
            {modelInfo.features_list.map(f => (
              <span key={f} className="text-xs px-2 py-0.5 rounded-sm font-mono"
                    style={{ background: 'oklch(0.72 0.12 75 / 0.12)', color: 'oklch(0.55 0.1 75)' }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
