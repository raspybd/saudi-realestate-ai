/* ═══════════════════════════════════════════════════════════
   بطاقات KPI — Digital Sands Design
   ═══════════════════════════════════════════════════════════ */

import { useEffect, useState } from 'react';
import { TrendingUp, Building2, DollarSign, MapPin, Calendar, BarChart } from 'lucide-react';
import type { AppSummary } from '@/hooks/useAppData';

function useCountUp(target: number, duration = 1200, delay = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      const start = Date.now();
      const step = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, duration, delay]);
  return value;
}

interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  color: string;
  delay?: number;
  badge?: string;
}

function KpiCard({ label, value, unit, icon: Icon, color, delay = 0, badge }: KpiCardProps) {
  return (
    <div
      className="kpi-card animate-card-enter"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg" style={{ background: `${color}18` }}>
          <Icon size={18} style={{ color }} />
        </div>
        {badge && (
          <span className="source-badge source-badge-moj">{badge}</span>
        )}
      </div>
      <div className="kpi-number mb-1">{value}</div>
      {unit && <div className="text-xs text-muted-foreground font-mono mb-1">{unit}</div>}
      <div className="text-sm text-muted-foreground font-medium">{label}</div>
    </div>
  );
}

interface KpiCardsProps {
  summary: AppSummary;
}

export default function KpiCards({ summary }: KpiCardsProps) {
  const transactions = useCountUp(summary.total_transactions, 1500, 100);
  const value = useCountUp(summary.total_value_billion, 1500, 200);
  const ppsm = useCountUp(summary.avg_ppsm, 1200, 300);

  const fmt = (n: number) => n.toLocaleString('ar-SA');

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <KpiCard
        label="إجمالي الصفقات"
        value={fmt(transactions)}
        unit="صفقة"
        icon={Building2}
        color="oklch(0.28 0.07 240)"
        delay={0}
        badge="MOJ"
      />
      <KpiCard
        label="قيمة السوق الإجمالية"
        value={fmt(value)}
        unit="مليار ريال"
        icon={DollarSign}
        color="oklch(0.72 0.12 75)"
        delay={50}
      />
      <KpiCard
        label="متوسط سعر المتر"
        value={fmt(ppsm)}
        unit="ريال / م²"
        icon={TrendingUp}
        color="oklch(0.52 0.13 155)"
        delay={100}
      />
      <KpiCard
        label="نطاق البيانات"
        value={summary.years_covered}
        icon={Calendar}
        color="oklch(0.52 0.15 25)"
        delay={150}
        badge="REGA"
      />
      <KpiCard
        label="المناطق المشمولة"
        value={summary.regions_count}
        unit="منطقة إدارية"
        icon={MapPin}
        color="oklch(0.55 0.08 240)"
        delay={200}
      />
      <KpiCard
        label="المدن المشمولة"
        value={summary.cities_count}
        unit="مدينة"
        icon={BarChart}
        color="oklch(0.72 0.12 75)"
        delay={250}
        badge="GASTAT"
      />
    </div>
  );
}
