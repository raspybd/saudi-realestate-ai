/* ═══════════════════════════════════════════════════════════
   صفحة التنبؤات 2026 — Digital Sands Design
   تشمل: مخططات التنبؤ + حاسبة تقدير السعر التفاعلية
   ═══════════════════════════════════════════════════════════ */

import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import type { AppData, Prediction2026 } from '@/hooks/useAppData';
import { TrendingUp, TrendingDown, Minus, Calculator, Sparkles, ChevronDown } from 'lucide-react';

interface PredictionsProps {
  data: AppData;
}

/* ── حاسبة التنبؤ التفاعلية ── */
function PriceCalculator({ predictions }: { predictions: Prediction2026[] }) {
  const regions = useMemo(() => Array.from(new Set(predictions.map(p => p.region))).sort(), [predictions]);
  const [region, setRegion] = useState(regions[0] ?? '');
  const [propType, setPropType] = useState<'سكني' | 'تجاري'>('سكني');
  const [area, setArea] = useState<string>('300');
  const [calculated, setCalculated] = useState(false);

  const match = useMemo(
    () => predictions.find(p => p.region === region && p.property_type === propType),
    [predictions, region, propType]
  );

  const areaNum = parseFloat(area) || 0;
  const estimatedPrice = match ? Math.round(match.predicted_ppsm_2026 * areaNum) : 0;
  const actualPrice = match ? Math.round(match.actual_ppsm_2025 * areaNum) : 0;
  const priceDiff = estimatedPrice - actualPrice;
  const priceDiffPct = match ? match.change_pct : 0;

  const handleCalculate = () => {
    if (areaNum > 0 && match) setCalculated(true);
  };

  const formatPrice = (n: number) =>
    n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(2)} مليون ريال`
      : `${n.toLocaleString('ar-SA')} ريال`;

  return (
    <div
      className="rounded-2xl overflow-hidden animate-card-enter"
      style={{
        background: 'linear-gradient(135deg, oklch(0.18 0.07 240) 0%, oklch(0.22 0.06 250) 100%)',
        boxShadow: '0 8px 32px oklch(0.18 0.07 240 / 0.25)',
      }}
    >
      {/* رأس الحاسبة */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'oklch(0.72 0.12 75 / 0.2)' }}
        >
          <Calculator size={20} style={{ color: 'oklch(0.85 0.1 75)' }} />
        </div>
        <div>
          <h2 className="font-bold text-lg" style={{ color: 'oklch(0.97 0.008 80)' }}>
            حاسبة تقدير السعر
          </h2>
          <p className="text-xs" style={{ color: 'oklch(0.75 0.04 240)' }}>
            تنبؤ بسعر العقار في 2026 بناءً على نموذج AI
          </p>
        </div>
        <div
          className="mr-auto text-xs px-2.5 py-1 rounded-full font-mono font-semibold"
          style={{ background: 'oklch(0.72 0.12 75 / 0.2)', color: 'oklch(0.85 0.1 75)' }}
        >
          R² = 0.736
        </div>
      </div>

      {/* نموذج الإدخال */}
      <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* المنطقة */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: 'oklch(0.75 0.04 240)' }}>
            المنطقة الإدارية
          </label>
          <div className="relative">
            <select
              value={region}
              onChange={e => { setRegion(e.target.value); setCalculated(false); }}
              className="w-full appearance-none rounded-xl px-4 py-3 text-sm font-medium pr-10"
              style={{
                background: 'oklch(0.28 0.06 240)',
                color: 'oklch(0.97 0.008 80)',
                border: '1.5px solid oklch(0.38 0.06 240)',
                outline: 'none',
              }}
            >
              {regions.map(r => (
                <option key={r} value={r} style={{ background: 'oklch(0.22 0.06 250)' }}>{r}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'oklch(0.65 0.04 240)' }} />
          </div>
        </div>

        {/* نوع العقار */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: 'oklch(0.75 0.04 240)' }}>
            نوع العقار
          </label>
          <div className="flex gap-2 h-[46px]">
            {(['سكني', 'تجاري'] as const).map(t => (
              <button
                key={t}
                onClick={() => { setPropType(t); setCalculated(false); }}
                className="flex-1 rounded-xl text-sm font-semibold transition-all duration-150"
                style={{
                  background: propType === t ? 'oklch(0.72 0.12 75)' : 'oklch(0.28 0.06 240)',
                  color: propType === t ? 'oklch(0.12 0.04 240)' : 'oklch(0.75 0.04 240)',
                  border: `1.5px solid ${propType === t ? 'oklch(0.72 0.12 75)' : 'oklch(0.38 0.06 240)'}`,
                  transform: propType === t ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* المساحة */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: 'oklch(0.75 0.04 240)' }}>
            المساحة (م²)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={area}
              min={1}
              max={10000}
              onChange={e => { setArea(e.target.value); setCalculated(false); }}
              onKeyDown={e => e.key === 'Enter' && handleCalculate()}
              placeholder="أدخل المساحة"
              className="flex-1 rounded-xl px-4 py-3 text-sm font-mono font-medium"
              style={{
                background: 'oklch(0.28 0.06 240)',
                color: 'oklch(0.97 0.008 80)',
                border: '1.5px solid oklch(0.38 0.06 240)',
                outline: 'none',
              }}
            />
            <button
              onClick={handleCalculate}
              disabled={!areaNum || !match}
              className="px-5 rounded-xl font-semibold text-sm transition-all duration-150 active:scale-95 disabled:opacity-40"
              style={{
                background: 'oklch(0.72 0.12 75)',
                color: 'oklch(0.12 0.04 240)',
              }}
            >
              احسب
            </button>
          </div>
        </div>
      </div>

      {/* نتيجة الحساب */}
      {calculated && match && areaNum > 0 && (
        <div
          className="mx-6 mb-6 rounded-xl p-5 animate-card-enter"
          style={{ background: 'oklch(0.28 0.06 240)', border: '1px solid oklch(0.38 0.06 240)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} style={{ color: 'oklch(0.72 0.12 75)' }} />
            <span className="text-sm font-semibold" style={{ color: 'oklch(0.97 0.008 80)' }}>
              نتيجة التنبؤ لعام 2026
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* السعر المتنبأ */}
            <div className="text-center">
              <div className="text-xs mb-1" style={{ color: 'oklch(0.65 0.04 240)' }}>السعر المتنبأ 2026</div>
              <div className="text-2xl font-bold font-mono" style={{ color: 'oklch(0.85 0.1 75)' }}>
                {formatPrice(estimatedPrice)}
              </div>
              <div className="text-xs mt-1 font-mono" style={{ color: 'oklch(0.65 0.04 240)' }}>
                {match.predicted_ppsm_2026.toLocaleString('ar-SA')} ريال/م²
              </div>
            </div>

            {/* السعر الحالي 2025 */}
            <div className="text-center">
              <div className="text-xs mb-1" style={{ color: 'oklch(0.65 0.04 240)' }}>السعر الفعلي 2025</div>
              <div className="text-2xl font-bold font-mono" style={{ color: 'oklch(0.75 0.04 240)' }}>
                {formatPrice(actualPrice)}
              </div>
              <div className="text-xs mt-1 font-mono" style={{ color: 'oklch(0.65 0.04 240)' }}>
                {match.actual_ppsm_2025.toLocaleString('ar-SA')} ريال/م²
              </div>
            </div>

            {/* الفرق */}
            <div className="text-center">
              <div className="text-xs mb-1" style={{ color: 'oklch(0.65 0.04 240)' }}>التغير المتوقع</div>
              <div
                className="text-2xl font-bold font-mono"
                style={{ color: priceDiffPct > 0 ? 'oklch(0.65 0.18 25)' : 'oklch(0.55 0.15 155)' }}
              >
                {priceDiff > 0 ? '+' : ''}{formatPrice(Math.abs(priceDiff))}
              </div>
              <div
                className="text-xs mt-1 font-mono font-semibold px-2 py-0.5 rounded-full inline-block"
                style={{
                  background: priceDiffPct > 0 ? 'oklch(0.65 0.18 25 / 0.15)' : 'oklch(0.55 0.15 155 / 0.15)',
                  color: priceDiffPct > 0 ? 'oklch(0.65 0.18 25)' : 'oklch(0.55 0.15 155)',
                }}
              >
                {priceDiffPct > 0 ? '▲' : '▼'} {Math.abs(priceDiffPct)}%
              </div>
            </div>
          </div>

          {/* شريط المقارنة */}
          <div className="mt-5">
            <div className="flex justify-between text-xs mb-1.5" style={{ color: 'oklch(0.65 0.04 240)' }}>
              <span>2025 (فعلي)</span>
              <span>2026 (متنبأ)</span>
            </div>
            <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'oklch(0.22 0.06 250)' }}>
              <div
                className="absolute top-0 right-0 h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min((actualPrice / Math.max(estimatedPrice, actualPrice)) * 100, 100)}%`,
                  background: 'oklch(0.45 0.05 240)',
                }}
              />
              <div
                className="absolute top-0 right-0 h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min((estimatedPrice / Math.max(estimatedPrice, actualPrice)) * 100, 100)}%`,
                  background: priceDiffPct > 0
                    ? 'linear-gradient(90deg, oklch(0.45 0.05 240), oklch(0.65 0.18 25))'
                    : 'linear-gradient(90deg, oklch(0.45 0.05 240), oklch(0.55 0.15 155))',
                  opacity: 0.7,
                }}
              />
            </div>
          </div>

          <p className="text-xs mt-4" style={{ color: 'oklch(0.55 0.04 240)' }}>
            * التنبؤ مبني على نموذج Ensemble (XGBoost + LightGBM) مدرّب على {' '}
            <span className="font-mono">944,234</span> صفقة. النتائج للاسترشاد فقط وليست ضماناً استثمارياً.
          </p>
        </div>
      )}

      {/* مساعدة أولية — قبل الحساب */}
      {!calculated && match && (
        <div className="mx-6 mb-6 rounded-xl p-4 flex items-center gap-3"
          style={{ background: 'oklch(0.28 0.06 240 / 0.5)', border: '1px dashed oklch(0.38 0.06 240)' }}>
          <div className="text-xs" style={{ color: 'oklch(0.65 0.04 240)' }}>
            متوسط مساحة العقار {propType} في {region}:{' '}
            <span className="font-mono font-semibold" style={{ color: 'oklch(0.85 0.1 75)' }}>
              {match.avg_area_sqm.toLocaleString('ar-SA')} م²
            </span>
            {' '}— سعر المتر الفعلي 2025:{' '}
            <span className="font-mono font-semibold" style={{ color: 'oklch(0.75 0.04 240)' }}>
              {match.actual_ppsm_2025.toLocaleString('ar-SA')} ريال/م²
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── الصفحة الرئيسية ── */
export default function Predictions({ data }: PredictionsProps) {
  const { predictions_2026 } = data;
  const [propFilter, setPropFilter] = useState<'سكني' | 'تجاري'>('سكني');

  const filtered = predictions_2026
    .filter(p => p.property_type === propFilter)
    .sort((a, b) => b.predicted_ppsm_2026 - a.predicted_ppsm_2026);

  const chartData = filtered.map(p => ({
    region: p.region,
    '2025 (فعلي)': p.actual_ppsm_2025,
    '2026 (متنبأ)': p.predicted_ppsm_2026,
    change: p.change_pct,
  }));

  const changeChartData = filtered.map(p => ({
    region: p.region,
    change: p.change_pct,
  }));

  const rising = filtered.filter(p => p.change_pct > 1).length;
  const falling = filtered.filter(p => p.change_pct < -1).length;
  const stable = filtered.length - rising - falling;
  const avgChange = (filtered.reduce((s, p) => s + p.change_pct, 0) / filtered.length).toFixed(1);

  return (
    <div className="space-y-8 animate-card-enter">
      {/* العنوان */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold" style={{ color: 'oklch(0.18 0.04 240)' }}>
            التنبؤات 2026
          </h1>
          <span className="text-xs px-2 py-1 rounded font-mono font-semibold"
                style={{ background: 'oklch(0.72 0.12 75 / 0.15)', color: 'oklch(0.55 0.1 75)' }}>
            نموذج Ensemble AI
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          تنبؤات مبنية على XGBoost + LightGBM مدرّبة على 944,234 صفقة عقارية (R² = 0.736)
        </p>
        <hr className="gold-divider mt-3" />
      </div>

      {/* ── حاسبة التنبؤ التفاعلية ── */}
      <PriceCalculator predictions={predictions_2026} />

      {/* تبديل نوع العقار */}
      <div className="flex gap-2 pt-2">
        {(['سكني', 'تجاري'] as const).map(type => (
          <button
            key={type}
            onClick={() => setPropFilter(type)}
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
            style={{
              background: propFilter === type ? 'oklch(0.28 0.07 240)' : 'transparent',
              color: propFilter === type ? 'oklch(0.97 0.008 80)' : 'oklch(0.52 0.03 240)',
              border: `1.5px solid ${propFilter === type ? 'oklch(0.28 0.07 240)' : 'oklch(0.88 0.015 80)'}`,
            }}
          >
            {type}
          </button>
        ))}
      </div>

      {/* بطاقات الملخص */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'متوسط التغير المتوقع', value: `${avgChange}%`, icon: avgChange > '0' ? TrendingUp : TrendingDown, color: Number(avgChange) > 0 ? '#C0392B' : '#2D7A4F' },
          { label: 'مناطق مرتفعة', value: rising, icon: TrendingUp, color: '#C0392B' },
          { label: 'مناطق منخفضة', value: falling, icon: TrendingDown, color: '#2D7A4F' },
          { label: 'مناطق مستقرة', value: stable, icon: Minus, color: '#C9A84C' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="kpi-card animate-card-enter" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} style={{ color: item.color }} />
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </div>
              <div className="kpi-number text-2xl" style={{ color: item.color }}>{item.value}</div>
            </div>
          );
        })}
      </div>

      {/* مخطط المقارنة */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">مقارنة الأسعار الفعلية والمتنبأة — {propFilter}</h2>
          <span className="source-badge source-badge-rega">ريال/م²</span>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                   tickFormatter={v => v.toLocaleString('ar-SA')} />
            <YAxis type="category" dataKey="region" tick={{ fontSize: 10 }} width={120} />
            <Tooltip
              formatter={(v: number, name: string) => [`${v.toLocaleString('ar-SA')} ريال/م²`, name]}
              contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
            />
            <Bar dataKey="2025 (فعلي)" fill="#4472c4" radius={[0, 3, 3, 0]} />
            <Bar dataKey="2026 (متنبأ)" fill="#C9A84C" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* مخطط نسبة التغير */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">نسبة التغير المتوقعة 2026 — {propFilter}</h2>
          <span className="source-badge source-badge-rega">%</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={changeChartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" horizontal={false} />
            <XAxis type="number" tickFormatter={v => `${v}%`} tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
            <YAxis type="category" dataKey="region" tick={{ fontSize: 10 }} width={120} />
            <Tooltip
              formatter={(v: number) => [`${v}%`, 'نسبة التغير']}
              contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
            />
            <Bar dataKey="change" radius={[0, 4, 4, 0]}>
              {changeChartData.map((entry, i) => (
                <Cell key={i} fill={entry.change > 0 ? '#C0392B' : '#2D7A4F'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* جدول التفاصيل */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">تفاصيل التنبؤات — {propFilter}</h2>
          <span className="source-badge source-badge-rega">Ensemble AI</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground">المنطقة</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">سعر المتر 2025</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">سعر المتر 2026</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">التغير</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">متوسط السعر 2026</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">متوسط المساحة</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: Prediction2026, i) => (
                <tr key={p.region}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    style={{ animationDelay: `${300 + i * 25}ms` }}>
                  <td className="py-2.5 px-3 font-medium">{p.region}</td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {p.actual_ppsm_2025.toLocaleString('ar-SA')}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold" style={{ color: 'oklch(0.28 0.07 240)' }}>
                    {p.predicted_ppsm_2026.toLocaleString('ar-SA')}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className="font-mono font-semibold text-xs px-2 py-0.5 rounded"
                      style={{
                        background: p.change_pct > 0 ? 'oklch(0.52 0.15 25 / 0.1)' : 'oklch(0.52 0.13 155 / 0.1)',
                        color: p.change_pct > 0 ? 'oklch(0.52 0.15 25)' : 'oklch(0.38 0.1 155)',
                      }}
                    >
                      {p.change_pct > 0 ? '+' : ''}{p.change_pct}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {p.predicted_avg_price_2026.toLocaleString('ar-SA')} ر
                  </td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {p.avg_area_sqm.toLocaleString('ar-SA')} م²
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ملاحظة المنهجية */}
      <div className="rounded-lg p-4 border" style={{ background: 'oklch(0.28 0.07 240 / 0.05)', borderColor: 'oklch(0.28 0.07 240 / 0.2)' }}>
        <h3 className="font-semibold text-sm mb-2" style={{ color: 'oklch(0.28 0.07 240)' }}>
          ملاحظة حول المنهجية
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          النموذج مدرّب على <span className="font-mono font-semibold">944,234</span> صفقة عقارية من وزارة العدل (2020-2025).
          يستخدم <span className="font-semibold">Ensemble</span> من XGBoost و LightGBM مع Target Encoding للمناطق والمدن والأحياء.
          دقة النموذج: <span className="font-mono font-semibold">R² = 0.736</span> | MAE = 560 ريال/م².
          التنبؤات تعكس الاتجاهات الإحصائية وليست ضمانات استثمارية.
        </p>
      </div>
    </div>
  );
}
