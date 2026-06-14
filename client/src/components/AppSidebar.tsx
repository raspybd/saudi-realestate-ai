/* ═══════════════════════════════════════════════════════════
   الشريط الجانبي — Digital Sands Design
   ═══════════════════════════════════════════════════════════ */

import { BarChart3, TrendingUp, Map, Calculator, Database, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: BarChart3 },
  { id: 'trends', label: 'اتجاهات الأسعار', icon: TrendingUp },
  { id: 'regions', label: 'تحليل المناطق', icon: Map },
  { id: 'predictions', label: 'التنبؤات 2026', icon: Calculator, badge: 'جديد' },
  { id: 'sources', label: 'مصادر البيانات', icon: Database },
];

interface AppSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function AppSidebar({ activeTab, onTabChange, collapsed, onToggleCollapse }: AppSidebarProps) {
  return (
    <aside
      className={cn(
        'flex flex-col h-screen sticky top-0 transition-all duration-300 ease-out',
        'bg-sidebar border-l border-sidebar-border',
        collapsed ? 'w-16' : 'w-64'
      )}
      style={{ direction: 'rtl' }}
    >
      {/* الشعار */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden bg-white">
          <img src="https://d2xsxph8kpxj0f.cloudfront.net/116937066/Wupksm8zahTia8uSLAnNXw/logo-ABFLkMjZJmTizrgMBzzrq5.webp" alt="logo" className="w-full h-full object-contain" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-bold text-sidebar-foreground leading-tight">محلل العقارات</div>
            <div className="text-xs text-sidebar-accent-foreground opacity-60 font-mono">AI · KSA</div>
          </div>
        )}
      </div>

      {/* القائمة */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-150',
                'animate-card-enter',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <span className="flex-1 text-right">{item.label}</span>
              )}
              {!collapsed && item.badge && (
                <span className="text-xs px-1.5 py-0.5 rounded-sm font-mono font-medium"
                      style={{ background: 'oklch(0.72 0.12 75 / 0.2)', color: 'oklch(0.72 0.12 75)' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* زر الطي */}
      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent transition-colors duration-150 text-xs"
        >
          <ChevronLeft
            size={16}
            className={cn('transition-transform duration-300', collapsed ? 'rotate-180' : '')}
          />
          {!collapsed && <span>طي القائمة</span>}
        </button>
      </div>

      {/* معلومات البيانات */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-sidebar-border">
          <div className="text-xs text-sidebar-accent-foreground opacity-50 space-y-0.5">
            <div className="font-mono">MOJ · REGA · GASTAT</div>
            <div>2020 – 2025</div>
          </div>
        </div>
      )}
    </aside>
  );
}
