import { useState, useEffect } from 'react';

export interface YearlyStat {
  year: number;
  num_transactions: number;
  avg_price: number;
  avg_ppsm: number;
  total_value: number;
}

export interface RegionStat {
  region: string;
  num_transactions: number;
  avg_price: number;
  avg_ppsm: number;
  median_price: number;
}

export interface RegionYearStat {
  region: string;
  year: number;
  avg_ppsm: number;
  num_transactions: number;
}

export interface PropertyTypeStat {
  property_type: string;
  year: number;
  avg_ppsm: number;
  count: number;
}

export interface Prediction2026 {
  region: string;
  property_type: string;
  avg_area_sqm: number;
  actual_ppsm_2025: number;
  predicted_ppsm_2026: number;
  change_pct: number;
  predicted_avg_price_2026: number;
}

export interface GastatIndex {
  year: number;
  period: string;
  region: string;
  price_index: number;
  annual_change: number;
}

export interface AppSummary {
  total_transactions: number;
  total_value_billion: number;
  avg_ppsm: number;
  years_covered: string;
  regions_count: number;
  cities_count: number;
}

export interface AppData {
  yearly_stats: YearlyStat[];
  region_stats: RegionStat[];
  region_year_stats: RegionYearStat[];
  property_type_stats: PropertyTypeStat[];
  predictions_2026: Prediction2026[];
  gastat_index: GastatIndex[];
  summary: AppSummary;
}

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/app_data.json')
      .then(res => {
        if (!res.ok) throw new Error('فشل تحميل البيانات');
        return res.json();
      })
      .then((d: AppData) => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return { data, loading, error };
}
