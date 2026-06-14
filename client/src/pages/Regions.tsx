/* ═══════════════════════════════════════════════════════════
   صفحة تحليل المناطق — Digital Sands Design
   تشمل: خريطة حرارية تفاعلية + مخططات مقارنة المناطق
   ═══════════════════════════════════════════════════════════ */

import { useRef, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import type { AppData, RegionStat } from '@/hooks/useAppData';
import { MapView } from '@/components/Map';
import { Map, BarChart2 } from 'lucide-react';

const COLORS = ['#1B3A5C', '#C9A84C', '#2D7A4F', '#C0392B', '#4A90D9', '#7B68EE', '#FF6B35',
                '#20B2AA', '#DC143C', '#8B4513', '#556B2F', '#8B008B', '#2F4F4F'];

const formatNumber = (n: number) => {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toLocaleString('ar-SA');
};

/* إحداثيات المناطق السعودية الإدارية */
const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  'الرياض':                  { lat: 24.7136, lng: 46.6753 },
  'مكة المكرمة':             { lat: 21.3891, lng: 39.8579 },
  'منطقة الشرقية':           { lat: 26.4207, lng: 50.0888 },
  'القصيم':                  { lat: 26.3260, lng: 43.9750 },
  'منطقة المدينة المنوره':   { lat: 24.5247, lng: 39.5692 },
  'عسير':                    { lat: 18.2164, lng: 42.5053 },
  'حائل':                    { lat: 27.5114, lng: 41.7208 },
  'تبوك':                    { lat: 28.3838, lng: 36.5550 },
  'جازان':                   { lat: 16.8892, lng: 42.5511 },
  'الجوف':                   { lat: 29.7941, lng: 39.8579 },
  'نجران':                   { lat: 17.5656, lng: 44.2289 },
  'الباحة':                  { lat: 20.0129, lng: 41.4677 },
  'الحدود الشمالية':         { lat: 30.9843, lng: 41.0188 },
};

/* نطاق ألوان الخريطة الحرارية */
function getPriceColor(ppsm: number, min: number, max: number): string {
  const ratio = (ppsm - min) / (max - min);
  // من أزرق داكن (منخفض) → ذهبي (متوسط) → أحمر داكن (مرتفع)
  if (ratio < 0.33) {
    const t = ratio / 0.33;
    const r = Math.round(27 + t * (201 - 27));
    const g = Math.round(58 + t * (168 - 58));
    const b = Math.round(92 + t * (76 - 92));
    return `rgb(${r},${g},${b})`;
  } else if (ratio < 0.66) {
    const t = (ratio - 0.33) / 0.33;
    const r = Math.round(201 + t * (192 - 201));
    const g = Math.round(168 + t * (57 - 168));
    const b = Math.round(76 + t * (43 - 76));
    return `rgb(${r},${g},${b})`;
  } else {
    const t = (ratio - 0.66) / 0.34;
    const r = Math.round(192 + t * (139 - 192));
    const g = Math.round(57 + t * (0 - 57));
    const b = Math.round(43 + t * (0 - 43));
    return `rgb(${r},${g},${b})`;
  }
}

/* مكوّن الخريطة الحرارية */
function RegionHeatMap({ regionStats }: { regionStats: RegionStat[] }) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [mapMetric, setMapMetric] = useState<'avg_ppsm' | 'num_transactions' | 'avg_price'>('avg_ppsm');

  const metricLabels: Record<string, string> = {
    avg_ppsm: 'سعر المتر المربع (ريال/م²)',
    num_transactions: 'عدد الصفقات',
    avg_price: 'متوسط سعر العقار (ريال)',
  };

  const buildMarkers = useCallback((map: google.maps.Map, metric: string) => {
    // إزالة الماركرز القديمة
    markersRef.current.forEach(m => { m.map = null; });
    markersRef.current = [];
    if (infoWindowRef.current) infoWindowRef.current.close();

    const values = regionStats.map(r => r[metric as keyof RegionStat] as number);
    const min = Math.min(...values);
    const max = Math.max(...values);

    infoWindowRef.current = new google.maps.InfoWindow();

    regionStats.forEach(region => {
      const coords = REGION_COORDS[region.region];
      if (!coords) return;

      const value = region[metric as keyof RegionStat] as number;
      const color = getPriceColor(value, min, max);
      const radius = 30 + ((value - min) / (max - min)) * 55;

      // إنشاء عنصر HTML مخصص للماركر
      const markerEl = document.createElement('div');
      markerEl.style.cssText = `
        width: ${radius}px;
        height: ${radius}px;
        border-radius: 50%;
        background: ${color};
        border: 2.5px solid rgba(255,255,255,0.8);
        box-shadow: 0 2px 12px rgba(0,0,0,0.35);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s ease;
        font-family: 'IBM Plex Mono', monospace;
        font-size: ${radius > 55 ? '10px' : '8px'};
        font-weight: 700;
        color: white;
        text-shadow: 0 1px 3px rgba(0,0,0,0.5);
        text-align: center;
        line-height: 1.2;
        padding: 2px;
        direction: rtl;
      `;

      const shortLabel = metric === 'avg_ppsm'
        ? `${Math.round(value / 1000)}K`
        : metric === 'num_transactions'
        ? `${Math.round(value / 1000)}K`
        : `${(value / 1_000_000).toFixed(1)}M`;

      markerEl.innerHTML = shortLabel;

      markerEl.addEventListener('mouseenter', () => {
        markerEl.style.transform = 'scale(1.15)';
        markerEl.style.zIndex = '999';
      });
      markerEl.addEventListener('mouseleave', () => {
        markerEl.style.transform = 'scale(1)';
        markerEl.style.zIndex = '';
      });

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: coords,
        content: markerEl,
        title: region.region,
      });

      marker.addListener('click', () => {
        const content = `
          <div dir="rtl" style="font-family:'IBM Plex Sans Arabic',sans-serif;padding:8px 4px;min-width:200px">
            <div style="font-weight:700;font-size:15px;margin-bottom:8px;color:#1B3A5C">${region.region}</div>
            <table style="width:100%;font-size:12px;border-collapse:collapse">
              <tr style="border-bottom:1px solid #eee">
                <td style="padding:4px 0;color:#666">سعر المتر</td>
                <td style="padding:4px 0;font-weight:600;font-family:'IBM Plex Mono',monospace;text-align:left">
                  ${region.avg_ppsm.toLocaleString('ar-SA')} ريال/م²
                </td>
              </tr>
              <tr style="border-bottom:1px solid #eee">
                <td style="padding:4px 0;color:#666">عدد الصفقات</td>
                <td style="padding:4px 0;font-weight:600;font-family:'IBM Plex Mono',monospace;text-align:left">
                  ${region.num_transactions.toLocaleString('ar-SA')}
                </td>
              </tr>
              <tr style="border-bottom:1px solid #eee">
                <td style="padding:4px 0;color:#666">متوسط السعر</td>
                <td style="padding:4px 0;font-weight:600;font-family:'IBM Plex Mono',monospace;text-align:left">
                  ${region.avg_price.toLocaleString('ar-SA')} ريال
                </td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#666">الوسيط</td>
                <td style="padding:4px 0;font-weight:600;font-family:'IBM Plex Mono',monospace;text-align:left">
                  ${region.median_price.toLocaleString('ar-SA')} ريال
                </td>
              </tr>
            </table>
          </div>
        `;
        infoWindowRef.current!.setContent(content);
        infoWindowRef.current!.open({ map, anchor: marker });
      });

      markersRef.current.push(marker);
    });
  }, [regionStats]);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    buildMarkers(map, mapMetric);
  }, [buildMarkers, mapMetric]);

  const handleMetricChange = (metric: string) => {
    setMapMetric(metric as typeof mapMetric);
    if (mapRef.current) {
      buildMarkers(mapRef.current, metric);
    }
  };

  const values = regionStats.map(r => r[mapMetric]);
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <div className="kpi-card animate-card-enter" style={{ animationDelay: '50ms' }}>
      {/* رأس الخريطة */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Map size={18} style={{ color: 'oklch(0.55 0.1 75)' }} />
          <h2 className="font-bold text-base">الخريطة الحرارية للمناطق</h2>
        </div>
        <div className="flex gap-2 flex-wrap">
          {Object.entries(metricLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => handleMetricChange(key)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150"
              style={{
                background: mapMetric === key ? 'oklch(0.28 0.07 240)' : 'transparent',
                color: mapMetric === key ? 'oklch(0.97 0.008 80)' : 'oklch(0.52 0.03 240)',
                border: `1.5px solid ${mapMetric === key ? 'oklch(0.28 0.07 240)' : 'oklch(0.88 0.015 80)'}`,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* الخريطة */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid oklch(0.88 0.015 80)' }}>
        <MapView
          initialCenter={{ lat: 24.0, lng: 44.5 }}
          initialZoom={5}
          onMapReady={handleMapReady}
          className="w-full h-[480px]"
        />
      </div>

      {/* مفتاح الألوان */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs text-muted-foreground">منخفض</span>
        <div className="flex-1 h-3 rounded-full" style={{
          background: 'linear-gradient(to left, rgb(139,0,0), rgb(192,57,43), rgb(201,168,76), rgb(27,58,92))',
        }} />
        <span className="text-xs text-muted-foreground">مرتفع</span>
        <div className="flex items-center gap-1.5 mr-4">
          <span className="text-xs font-mono text-muted-foreground">
            {min.toLocaleString('ar-SA')}
          </span>
          <span className="text-xs text-muted-foreground">—</span>
          <span className="text-xs font-mono text-muted-foreground">
            {max.toLocaleString('ar-SA')}
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        حجم الدائرة يعكس القيمة النسبية — انقر على أي منطقة لعرض التفاصيل الكاملة
      </p>
    </div>
  );
}

interface RegionsProps {
  data: AppData;
}

export default function Regions({ data }: RegionsProps) {
  const { region_stats } = data;
  const [activeView, setActiveView] = useState<'map' | 'charts'>('map');

  const sortedByPpsm = [...region_stats].sort((a, b) => b.avg_ppsm - a.avg_ppsm);
  const sortedByCount = [...region_stats].sort((a, b) => b.num_transactions - a.num_transactions);

  const maxPpsm = Math.max(...region_stats.map(r => r.avg_ppsm));
  const maxCount = Math.max(...region_stats.map(r => r.num_transactions));
  const radarData = region_stats.map(r => ({
    region: r.region,
    'سعر المتر': Math.round((r.avg_ppsm / maxPpsm) * 100),
    'حجم الصفقات': Math.round((r.num_transactions / maxCount) * 100),
  })).sort((a, b) => b['سعر المتر'] - a['سعر المتر']).slice(0, 8);

  return (
    <div className="space-y-8 animate-card-enter">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'oklch(0.18 0.04 240)' }}>
          تحليل المناطق
        </h1>
        <p className="text-sm text-muted-foreground">مقارنة شاملة لأسعار العقارات بين المناطق السعودية</p>
        <hr className="gold-divider mt-3" />
      </div>

      {/* تبديل العرض */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveView('map')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
          style={{
            background: activeView === 'map' ? 'oklch(0.28 0.07 240)' : 'transparent',
            color: activeView === 'map' ? 'oklch(0.97 0.008 80)' : 'oklch(0.52 0.03 240)',
            border: `1.5px solid ${activeView === 'map' ? 'oklch(0.28 0.07 240)' : 'oklch(0.88 0.015 80)'}`,
          }}
        >
          <Map size={15} />
          الخريطة الحرارية
        </button>
        <button
          onClick={() => setActiveView('charts')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
          style={{
            background: activeView === 'charts' ? 'oklch(0.28 0.07 240)' : 'transparent',
            color: activeView === 'charts' ? 'oklch(0.97 0.008 80)' : 'oklch(0.52 0.03 240)',
            border: `1.5px solid ${activeView === 'charts' ? 'oklch(0.28 0.07 240)' : 'oklch(0.88 0.015 80)'}`,
          }}
        >
          <BarChart2 size={15} />
          المخططات التفصيلية
        </button>
      </div>

      {/* الخريطة الحرارية */}
      {activeView === 'map' && (
        <RegionHeatMap regionStats={region_stats} />
      )}

      {/* بطاقات المناطق */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedByPpsm.map((r, i) => {
          const changeVsAvg = ((r.avg_ppsm - data.summary.avg_ppsm) / data.summary.avg_ppsm * 100).toFixed(1);
          const isAboveAvg = r.avg_ppsm > data.summary.avg_ppsm;
          return (
            <div
              key={r.region}
              className="kpi-card animate-card-enter"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-base">{r.region}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">
                    {r.num_transactions.toLocaleString('ar-SA')} صفقة
                  </div>
                </div>
                <div
                  className="text-xs px-2 py-1 rounded font-mono font-semibold"
                  style={{
                    background: isAboveAvg ? 'oklch(0.52 0.15 25 / 0.12)' : 'oklch(0.52 0.13 155 / 0.12)',
                    color: isAboveAvg ? 'oklch(0.52 0.15 25)' : 'oklch(0.38 0.1 155)',
                  }}
                >
                  {isAboveAvg ? '+' : ''}{changeVsAvg}%
                </div>
              </div>
              <div className="flex items-end gap-2">
                <div className="kpi-number text-2xl">{r.avg_ppsm.toLocaleString('ar-SA')}</div>
                <div className="text-xs text-muted-foreground mb-1 font-mono">ريال/م²</div>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${(r.avg_ppsm / sortedByPpsm[0].avg_ppsm) * 100}%`,
                    background: COLORS[i % COLORS.length],
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1.5 font-mono">
                <span>وسيط: {r.median_price.toLocaleString('ar-SA')} ر</span>
                <span>متوسط: {r.avg_price.toLocaleString('ar-SA')} ر</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* المخططات التفصيلية */}
      {activeView === 'charts' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* متوسط سعر المتر */}
            <div className="kpi-card animate-card-enter" style={{ animationDelay: '200ms' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base">متوسط سعر المتر المربع</h2>
                <span className="source-badge source-badge-moj">ريال/م²</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={sortedByPpsm} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" horizontal={false} />
                  <XAxis type="number" tickFormatter={formatNumber} tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                  <YAxis type="category" dataKey="region" tick={{ fontSize: 10 }} width={110} />
                  <Tooltip
                    formatter={(v: number) => [`${v.toLocaleString('ar-SA')} ريال/م²`, 'متوسط سعر المتر']}
                    contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
                  />
                  <Bar dataKey="avg_ppsm" radius={[0, 4, 4, 0]}>
                    {sortedByPpsm.map((_, i) => (
                      <rect key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* حجم الصفقات */}
            <div className="kpi-card animate-card-enter" style={{ animationDelay: '250ms' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base">حجم الصفقات حسب المنطقة</h2>
                <span className="source-badge source-badge-moj">عدد الصفقات</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={sortedByCount} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.015 80)" horizontal={false} />
                  <XAxis type="number" tickFormatter={formatNumber} tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                  <YAxis type="category" dataKey="region" tick={{ fontSize: 10 }} width={110} />
                  <Tooltip
                    formatter={(v: number) => [v.toLocaleString('ar-SA'), 'عدد الصفقات']}
                    contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }}
                  />
                  <Bar dataKey="num_transactions" fill="#C9A84C" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* مخطط الرادار */}
          <div className="kpi-card animate-card-enter" style={{ animationDelay: '300ms' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">مقارنة المناطق (سعر المتر vs حجم الصفقات)</h2>
              <span className="source-badge source-badge-moj">أكبر 8 مناطق</span>
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-6">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="oklch(0.88 0.015 80)" />
                  <PolarAngleAxis dataKey="region" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fontFamily: 'IBM Plex Mono' }} />
                  <Radar name="سعر المتر" dataKey="سعر المتر" stroke="#1B3A5C" fill="#1B3A5C" fillOpacity={0.2} />
                  <Radar name="حجم الصفقات" dataKey="حجم الصفقات" stroke="#C9A84C" fill="#C9A84C" fillOpacity={0.2} />
                  <Tooltip contentStyle={{ fontFamily: 'IBM Plex Sans Arabic', fontSize: 12, direction: 'rtl' }} />
                </RadarChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-3 min-w-48">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 rounded" style={{ background: '#1B3A5C' }} />
                  <span className="text-sm">سعر المتر (نسبي)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 rounded" style={{ background: '#C9A84C' }} />
                  <span className="text-sm">حجم الصفقات (نسبي)</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  القيم منسوبة إلى أعلى منطقة (100%) لتسهيل المقارنة
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
