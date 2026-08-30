import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Sidebar: React.FC = () => {
  const { currentPath, navigate, currentRole, activeAlerts, kpis } = useApp();
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const navItems: {
    index: string;
    path: string;
    label: string;
    badge?: string | number;
    badgeColor?: string;
    roles?: UserRole[];
    tag?: string;
  }[] = [
    { index: '01', path: '/dashboard', label: 'Command Center' },
    { index: '02', path: '/monitoring', label: 'Live Monitoring', badge: 'LIVE', badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold' },
    { index: '03', path: '/detections', label: 'Debris Detections', badge: kpis?.totalDetections || '1284', badgeColor: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    { index: '04', path: '/hotspots', label: 'Pollution Hotspots', badge: '14', badgeColor: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    { index: '05', path: '/analytics', label: 'Environmental AI' },
    { index: '06', path: '/cleanup', label: 'Cleanup Missions', badge: '2', badgeColor: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    { index: '07', path: '/data', label: 'Data & UAV Ingestion' },
    { index: '08', path: '/devices', label: 'Sensors & Fleet', badge: '14/15', badgeColor: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    { index: '09', path: '/ai-models', label: 'AI Model Registry' },
    { index: '10', path: '/reports', label: 'Reports & Export' },
    { index: '11', path: '/admin', label: 'Admin Governance', badge: 'ADMIN', badgeColor: 'bg-rose-500/15 text-rose-400 border-rose-500/30', roles: ['ADMIN'] },
    { index: '12', path: '/settings', label: 'System Settings' },
  ];

  return (
    <aside
      className={`relative z-20 flex flex-col bg-[#051528] text-white border-r border-sky-500/20 transition-all duration-300 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Architecture Label */}
      <div className="px-4 py-3.5 border-b border-sky-500/15 flex items-center justify-between">
        {!collapsed ? (
          <div>
            <div className="text-[10px] font-mono tracking-widest text-sky-400 uppercase font-semibold">
              NAVIGATION MATRIX
            </div>
            <div className="text-[11px] font-mono text-sky-200/50">
              12 ACTIVE SECTORS
            </div>
          </div>
        ) : (
          <div className="mx-auto text-[10px] font-mono text-sky-400 font-bold">NAV</div>
        )}
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {/* Landing Page Portal Link */}
        <button
          onClick={() => navigate('/')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition-all group ${
            currentPath === '/'
              ? 'bg-[#0284C7] text-white font-bold shadow-[0_0_15px_rgba(2,132,199,0.35)]'
              : 'text-sky-200/70 hover:bg-[#0A2540] hover:text-white'
          }`}
          title="Interactive 3D Portal"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-mono text-sky-400/80 group-hover:text-sky-300">00</span>
            {!collapsed && <span className="font-semibold tracking-tight">Public 3D Portal</span>}
          </div>
          {!collapsed && (
            <span className="text-[9px] font-mono text-sky-300/60 bg-sky-950 px-1.5 py-0.5 rounded border border-sky-500/20">
              3D
            </span>
          )}
        </button>

        <div className="my-2 border-t border-sky-500/15" />

        {navItems.map((item) => {
          // Check role restrictions
          if (item.roles && !item.roles.includes(currentRole)) {
            if (item.path === '/admin') {
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono text-white/30 hover:text-white/60 transition-colors"
                  title="Admin Only (Click to inspect or switch role)"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] font-mono text-white/20">{item.index}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!collapsed && (
                    <span className="text-[9px] font-mono text-white/40 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                      ADMIN
                    </span>
                  )}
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
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-[#0284C7] to-[#0A2540] text-white font-bold shadow-[0_0_15px_rgba(2,132,199,0.3)] border-l-2 border-sky-400'
                  : 'text-sky-100/70 hover:bg-[#0A2540]/80 hover:text-white'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`text-[10px] font-mono ${
                    isActive ? 'text-sky-300 font-bold' : 'text-sky-400/50 group-hover:text-sky-300'
                  }`}
                >
                  {item.index}
                </span>
                {!collapsed && <span className="truncate tracking-tight font-medium">{item.label}</span>}
              </div>

              {!collapsed && item.badge !== undefined && (
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                    item.badgeColor || 'bg-sky-950/80 text-sky-300 border-sky-500/25'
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
      <div className="p-3 border-t border-sky-500/15 flex items-center justify-between bg-[#040D1A]/90 text-[10px] font-mono">
        {!collapsed && (
          <div className="text-sky-400/70 font-semibold tracking-wider">
            MARITIME OS v1.4
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="px-2 py-1 rounded text-sky-300/70 hover:text-white hover:bg-sky-900/30 transition-colors ml-auto font-mono text-[10px]"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? '▶' : '◀ COLLAPSE'}
        </button>
      </div>
    </aside>
  );
};
