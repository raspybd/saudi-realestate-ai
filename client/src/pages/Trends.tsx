/* ═══════════════════════════════════════════════════════════
   صفحة اتجاهات الأسعار — Digital Sands Design
   ═══════════════════════════════════════════════════════════ */

import { useState } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import type { AppData } from '@/hooks/useAppData';

const REGION_COLORS: Record<string, string> = {
  'الرياض': '#1B3A5C',
  'مكة المكرمة': '#C9A84C',
  'منطقة الشرقية': '#2D7A4F',
  'القصيم': '#C0392B',
  'منطقة المدينة المنوره': '#4A90D9',
  'عسير': '#7B68EE',
  'حائل': '#FF6B35',
  'تبوك': '#20B2AA',
  'جازان': '#DC143C',
  'الجوف': '#8B4513',
  'نجران': '#556B2F',
  'الباحة': '#8B008B',
  'الحدود الشمالية': '#2F4F4F',
};

const formatNumber = (n: number) => {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toLocaleString('ar-SA');
};

interface TrendsProps {
  data: AppData;
}

export default function Trends({ data }: TrendsProps) {
  const { yearly_stats, region_year_stats } = data;
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['الرياض', 'مكة المكرمة', 'منطقة الشرقية']);

  const allRegions = Array.from(new Set(region_year_stats.map(r => r.region))).sort();

  // بيانات المناطق المختارة عبر السنوات
  const years = Array.from(new Set(region_year_stats.map(r => r.year))).sort();
  const regionTrendData = years.map(year => {
    const row: Record<string, number | string> = { year };
    selectedRegions.forEach(region => {
      const found = region_year_stats.find(r => r.region === region && r.year === year);
      if (found) row[region] = found.avg_ppsm;
    });
    return row;
  });

  // بيانات القيمة الإجمالية
  const totalValueData = yearly_stats.map(y => ({
    year: y.year,
    'القيمة الإجمالية (مليار)': +(y.total_value / 1e9).toFixed(1),
  }));

  // نسبة التغير السنوي
  const changeData = yearly_stats.map((y, i) => {
    if (i === 0) return { year: y.year, change: 0 };
    const prev = yearly_stats[i - 1];
    return {
      year: y.year,
      change: +((y.avg_ppsm - prev.avg_ppsm) / prev.avg_ppsm * 100).toFixed(1),
    };
  }).slice(1);

  const toggleRegion = (region: string) => {
    setSelectedRegions(prev =>
      prev.includes(region)
        ? prev.filter(r => r !== region)
        : [...prev, region]
    );
  };

  return (
    <div className="space-y-8 animate-card-enter">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'oklch(0.18 0.04 240)' }}>
          اتجاهات الأسعار
        </h1>
        <p className="text-sm text-muted-foreground">تحليل تطور أسعار العقارات عبر الزمن</p>
        <hr className="gold-divider mt-3" />
      </div>

      {/* مخطط الاتجاه العام */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">تطور متوسط سعر المتر المربع الوطني</h2>
          <span className="source-badge source-badge-moj">وزارة العدل</span>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={yearly_stats}>
            <defs>
              <linearGradient id="ppsm-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1B3A5C" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#1B3A5C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
            <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
            <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
            <Tooltip
              formatter={(v: number) => [`${v.toLocaleString('ar-SA')} ريال/م²`, 'متوسط سعر المتر']}
              labelFormatter={(l) => `سنة ${l}`}
              contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
            />
            <Area
              type="monotone" dataKey="avg_ppsm"
              stroke="#1B3A5C" strokeWidth={2.5}
              fill="url(#ppsm-gradient)"
              dot={{ fill: '#1B3A5C', r: 5 }}
              activeDot={{ r: 7, fill: '#C9A84C' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* نسبة التغير السنوي */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">نسبة التغير السنوي في الأسعار</h2>
            <span className="source-badge source-badge-moj">%</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={changeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tickFormatter={v => `${v}%`} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                formatter={(v: number) => [`${v}%`, 'نسبة التغير']}
                labelFormatter={(l) => `سنة ${l}`}
                contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
              />
              <Bar dataKey="change" radius={[4, 4, 0, 0]}
                   fill="#2D7A4F"
                   label={{ position: 'top', fontSize: 11, fontFamily: 'IBM Plex Mono', formatter: (v: number) => `${v}%` }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* القيمة الإجمالية */}
        <div className="kpi-card animate-card-enter" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">القيمة الإجمالية للصفقات</h2>
            <span className="source-badge source-badge-moj">مليار ريال</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={totalValueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                formatter={(v: number) => [`${v} مليار ريال`, 'القيمة الإجمالية']}
                labelFormatter={(l) => `سنة ${l}`}
                contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
              />
              <Bar dataKey="القيمة الإجمالية (مليار)" fill="#C9A84C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* مقارنة المناطق عبر الزمن */}
      <div className="kpi-card animate-card-enter" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">تطور أسعار المناطق عبر الزمن</h2>
          <span className="source-badge source-badge-moj">اختر المناطق</span>
        </div>

        {/* اختيار المناطق */}
        <div className="flex flex-wrap gap-2 mb-5">
          {allRegions.map(region => (
            <button
              key={region}
              onClick={() => toggleRegion(region)}
              className="text-xs px-3 py-1.5 rounded-full border transition-all duration-150 font-medium"
              style={{
                background: selectedRegions.includes(region)
                  ? REGION_COLORS[region] || '#1B3A5C'
                  : 'transparent',
                color: selectedRegions.includes(region) ? 'white' : 'oklch(0.52 0.03 240)',
                borderColor: selectedRegions.includes(region)
                  ? REGION_COLORS[region] || '#1B3A5C'
                  : 'oklch(0.88 0.015 80)',
              }}
            >
              {region}
            </button>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={regionTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" />
            <XAxis dataKey="year" tick={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }} />
            <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
            <Tooltip
              formatter={(v: number, name: string) => [`${v.toLocaleString('ar-SA')} ريال/م²`, name]}
              labelFormatter={(l) => `سنة ${l}`}
              contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
            />
            <Legend wrapperStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12 }} />
            {selectedRegions.map(region => (
              <Line
                key={region}
                type="monotone"
                dataKey={region}
                stroke={REGION_COLORS[region] || '#1B3A5C'}
                strokeWidth={2}
                dot={{ r: 4 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
