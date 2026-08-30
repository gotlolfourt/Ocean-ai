import React, { useState } from 'react';
import {
  LayoutDashboard,
  Video,
  Radar,
  Flame,
  BarChart3,
  LifeBuoy,
  UploadCloud,
  Radio,
  BrainCircuit,
  FileText,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Home,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Sidebar: React.FC = () => {
  const { currentPath, navigate, currentRole, activeAlerts, kpis } = useApp();
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const navItems: {
    path: string;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    badgeColor?: string;
    roles?: UserRole[];
  }[] = [
    { path: '/dashboard', label: 'Command Center', icon: <LayoutDashboard className="w-4 h-4" /> },
    { path: '/monitoring', label: 'Live Monitoring', icon: <Video className="w-4 h-4" />, badge: 'LIVE', badgeColor: 'bg-[#F4F4F2] text-emerald-800 border-emerald-300' },
    { path: '/detections', label: 'Debris Detections', icon: <Radar className="w-4 h-4" />, badge: kpis?.totalDetections || '1.2k' },
    { path: '/hotspots', label: 'Pollution Hotspots', icon: <Flame className="w-4 h-4" />, badge: kpis?.activeHotspots || 18, badgeColor: 'bg-[#F4F4F2] text-amber-800 border-amber-300' },
    { path: '/analytics', label: 'Environmental AI', icon: <BarChart3 className="w-4 h-4" /> },
    { path: '/cleanup', label: 'Cleanup Missions', icon: <LifeBuoy className="w-4 h-4" />, badge: kpis?.cleanupMissionsCount || 3, badgeColor: 'bg-[#F4F4F2] text-neutral-800 border-black/10' },
    { path: '/data', label: 'Data & UAV Ingestion', icon: <UploadCloud className="w-4 h-4" /> },
    { path: '/devices', label: 'Sensors & Fleet', icon: <Radio className="w-4 h-4" />, badge: '14/15' },
    { path: '/ai-models', label: 'AI Model Registry', icon: <BrainCircuit className="w-4 h-4" /> },
    { path: '/reports', label: 'Reports & Export', icon: <FileText className="w-4 h-4" /> },
    { path: '/admin', label: 'Admin Governance', icon: <ShieldCheck className="w-4 h-4" />, roles: ['ADMIN'] },
    { path: '/settings', label: 'System Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside
      className={`relative z-20 flex flex-col bg-[#FFFFFF] border-r border-black/[0.08] transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Navigation List */}
      <div className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {/* Landing Page link */}
        <button
          onClick={() => navigate('/')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            currentPath === '/'
              ? 'bg-[#1C1C1B] text-[#F4F4F2] font-bold shadow-sm'
              : 'text-[#71716E] hover:bg-[#F4F4F2] hover:text-[#1C1C1B]'
          }`}
          title="Product Landing Page"
        >
          <div className="shrink-0">
            <Home className="w-4 h-4" />
          </div>
          {!collapsed && <span>Home / Portal</span>}
        </button>

        <div className="my-2 border-t border-black/[0.06]" />

        {navItems.map((item) => {
          // Check role restrictions
          if (item.roles && !item.roles.includes(currentRole)) {
            // Still render with locked badge if admin
            if (item.path === '/admin') {
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-neutral-400 hover:text-neutral-600 transition-colors opacity-70"
                  title="Admin Only (Click to inspect or switch role)"
                >
                  <div className="flex items-center gap-3">
                    <div className="shrink-0">{item.icon}</div>
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && <span className="text-[9px] font-mono text-neutral-400">ADMIN</span>}
                </button>
              );
            }
            return null;
          }

          const isActive =
            currentPath === item.path ||
            (item.path === '/detections' && currentPath.startsWith('/detections/')) ||
            (item.path === '/cleanup' && currentPath.startsWith('/cleanup/'));

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-[#1C1C1B] text-[#F4F4F2] font-bold shadow-sm'
                  : 'text-[#71716E] hover:bg-[#F4F4F2] hover:text-[#1C1C1B]'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <div className="flex items-center gap-3">
                <div className={`shrink-0 transition-colors ${isActive ? 'text-[#F4F4F2]' : 'text-[#71716E] group-hover:text-[#1C1C1B]'}`}>
                  {item.icon}
                </div>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>

              {!collapsed && item.badge !== undefined && (
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                    isActive
                      ? 'bg-neutral-800 text-neutral-200 border-neutral-700'
                      : item.badgeColor || 'bg-[#F4F4F2] text-[#71716E] border-black/[0.08]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="p-2 border-t border-black/[0.06] flex items-center justify-between">
        {!collapsed && (
          <div className="px-2 text-[9px] font-mono text-[#71716E] tracking-widest uppercase opacity-75">
            v1.4.2-PROD
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-[#71716E] hover:text-[#1C1C1B] hover:bg-[#F4F4F2] transition-colors ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
