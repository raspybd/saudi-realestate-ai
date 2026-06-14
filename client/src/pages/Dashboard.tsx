/* ═══════════════════════════════════════════════════════════
   لوحة التحكم الرئيسية — Digital Sands Design
   ═══════════════════════════════════════════════════════════ */

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import KpiCards from '@/components/KpiCards';
import type { AppData } from '@/hooks/useAppData';

const COLORS = ['#1B3A5C', '#C9A84C', '#2D7A4F', '#C0392B', '#4A90D9', '#7B68EE', '#FF6B35'];

const formatNumber = (n: number) => {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toLocaleString('ar-SA');
};

interface DashboardProps {
  data: AppData;
}

export default function Dashboard({ data }: DashboardProps) {
  const { yearly_stats, region_stats, property_type_stats, summary } = data;

  // بيانات توزيع المناطق
  const regionPieData = region_stats
    .sort((a, b) => b.num_transactions - a.num_transactions)
    .slice(0, 6)
    .map(r => ({ name: r.region, value: r.num_transactions }));

  // بيانات أنواع العقارات
  const propTypeData = property_type_stats
    .filter(p => p.property_type !== 'زراعي')
    .reduce((acc: Record<string, { year: number; سكني?: number; تجاري?: number }>, curr) => {
      if (!acc[curr.year]) acc[curr.year] = { year: curr.year };
      acc[curr.year][curr.property_type as 'سكني' | 'تجاري'] = curr.avg_ppsm;
      return acc;
    }, {});
  const propTypeChartData = Object.values(propTypeData).sort((a, b) => a.year - b.year);

  return (
    <div className="space-y-8 animate-card-enter">
      {/* العنوان */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold" style={{ color: 'oklch(0.18 0.04 240)' }}>
            لوحة التحكم
          </h1>
          <div className="flex gap-1.5">
            <span className="source-badge source-badge-moj">MOJ</span>
            <span className="source-badge source-badge-rega">REGA</span>
            <span className="source-badge source-badge-gastat">GASTAT</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          تحليل شامل لسوق العقارات السعودي — {summary.years_covered}
        </p>
        <hr className="gold-divider mt-3" />
      </div>

      {/* بطاقات KPI */}
      <KpiCards summary={summary} />

      {/* المخططات الرئيسية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* اتجاه سعر المتر المربع */}
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">اتجاه سعر المتر المربع</h2>
            <span className="source-badge source-badge-moj">وزارة العدل</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={yearly_stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                formatter={(v: number) => [`${v.toLocaleString('ar-SA')} ريال/م²`, 'متوسط السعر']}
                labelFormatter={(l) => `سنة ${l}`}
                contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
              />
              <Line
                type="monotone" dataKey="avg_ppsm"
                stroke="#1B3A5C" strokeWidth={2.5}
                dot={{ fill: '#1B3A5C', r: 5 }}
                activeDot={{ r: 7, fill: '#C9A84C' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* حجم الصفقات السنوية */}
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '350ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">حجم الصفقات السنوية</h2>
            <span className="source-badge source-badge-moj">وزارة العدل</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearly_stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                formatter={(v: number) => [v.toLocaleString('ar-SA'), 'عدد الصفقات']}
                labelFormatter={(l) => `سنة ${l}`}
                contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
              />
              <Bar dataKey="num_transactions" fill="#C9A84C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* توزيع الصفقات حسب المنطقة */}
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">توزيع الصفقات حسب المنطقة</h2>
            <span className="source-badge source-badge-moj">أكبر 6 مناطق</span>
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie
                  data={regionPieData}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  dataKey="value"
                  strokeWidth={2}
                  stroke="oklch(0.975 0.008 80)"
                >
                  {regionPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => [v.toLocaleString('ar-SA'), 'صفقة']}
                  contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {regionPieData.map((r, i) => (
                <div key={r.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-xs text-foreground flex-1 truncate">{r.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">{formatNumber(r.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* سعر المتر حسب نوع العقار */}
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '450ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">سعر المتر حسب نوع العقار</h2>
            <span className="source-badge source-badge-moj">سكني / تجاري</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={propTypeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                formatter={(v: number, name: string) => [`${v.toLocaleString('ar-SA')} ريال/م²`, name]}
                labelFormatter={(l) => `سنة ${l}`}
                contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
              />
              <Legend wrapperStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12 }} />
              <Line type="monotone" dataKey="سكني" stroke="#1B3A5C" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="تجاري" stroke="#C9A84C" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* جدول أسعار المناطق */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '500ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">متوسط الأسعار حسب المنطقة (2020-2025)</h2>
          <span className="source-badge source-badge-moj">وزارة العدل</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground">المنطقة</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">عدد الصفقات</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">متوسط السعر</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">سعر المتر</th>
                <th className="text-right py-2 px-3 font-semibold text-muted-foreground font-mono">الوسيط</th>
              </tr>
            </thead>
            <tbody>
              {region_stats
                .sort((a, b) => b.num_transactions - a.num_transactions)
                .map((r, i) => (
                  <tr key={r.region}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                      style={{ animationDelay: `${500 + i * 30}ms` }}>
                    <td className="py-2.5 px-3 font-medium">{r.region}</td>
                    <td className="py-2.5 px-3 font-mono text-muted-foreground">{r.num_transactions.toLocaleString('ar-SA')}</td>
                    <td className="py-2.5 px-3 font-mono">{r.avg_price.toLocaleString('ar-SA')} ر</td>
                    <td className="py-2.5 px-3 font-mono font-semibold" style={{ color: 'oklch(0.28 0.07 240)' }}>
                      {r.avg_ppsm.toLocaleString('ar-SA')}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-muted-foreground">{r.median_price.toLocaleString('ar-SA')} ر</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
