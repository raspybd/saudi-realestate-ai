/* ═══════════════════════════════════════════════════════════
   الصفحة الرئيسية — Digital Sands Design
   يجمع: Sidebar + الصفحات الفرعية + حالة التحميل
   ═══════════════════════════════════════════════════════════ */

import { useState } from 'react';
import { useAppData } from '@/hooks/useAppData';
import AppSidebar from '@/components/AppSidebar';
import Dashboard from './Dashboard';
import Trends from './Trends';
import Regions from './Regions';
import Predictions from './Predictions';
import Sources from './Sources';
import { Loader2, AlertCircle } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { data, loading, error } = useAppData();

  const renderPage = () => {
    if (!data) return null;
    switch (activeTab) {
      case 'dashboard': return <Dashboard data={data} />;
      case 'trends': return <Trends data={data} />;
      case 'regions': return <Regions data={data} />;
      case 'predictions': return <Predictions data={data} />;
      case 'sources': return <Sources />;
      default: return <Dashboard data={data} />;
    }
  };

  return (
    <div className="flex min-h-screen" style={{ direction: 'rtl', background: 'oklch(0.975 0.008 80)' }}>
      {/* الشريط الجانبي */}
      <AppSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(p => !p)}
      />

      {/* المحتوى الرئيسي */}
      <main className="flex-1 overflow-auto">
        {/* شريط علوي */}
        <header className="sticky top-0 z-10 border-b border-border px-6 py-3 flex items-center justify-between"
                style={{ background: 'oklch(0.975 0.008 80 / 0.95)', backdropFilter: 'blur(8px)' }}>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">محلل العقارات السعودية</span>
            <span className="text-muted-foreground/40">·</span>
            <span className="text-sm font-semibold">
              {activeTab === 'dashboard' && 'لوحة التحكم'}
              {activeTab === 'trends' && 'اتجاهات الأسعار'}
              {activeTab === 'regions' && 'تحليل المناطق'}
              {activeTab === 'predictions' && 'التنبؤات 2026'}
              {activeTab === 'sources' && 'مصادر البيانات'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">آخر تحديث: يونيو 2025</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </header>

        {/* حالة التحميل */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <Loader2 size={36} className="animate-spin" style={{ color: 'oklch(0.72 0.12 75)' }} />
            <div className="text-sm text-muted-foreground">جاري تحميل البيانات العقارية...</div>
            <div className="flex gap-1.5">
              <span className="source-badge source-badge-moj">MOJ</span>
              <span className="source-badge source-badge-rega">REGA</span>
              <span className="source-badge source-badge-gastat">GASTAT</span>
            </div>
          </div>
        )}

        {/* حالة الخطأ */}
        {error && (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <AlertCircle size={36} style={{ color: 'oklch(0.52 0.15 25)' }} />
            <div className="text-sm font-semibold">فشل تحميل البيانات</div>
            <div className="text-xs text-muted-foreground">{error}</div>
          </div>
        )}

        {/* المحتوى */}
        {!loading && !error && data && (
          <div className="p-6 max-w-7xl">
            {renderPage()}
          </div>
        )}
      </main>
    </div>
  );
}
