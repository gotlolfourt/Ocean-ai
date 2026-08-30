import React, { useState, useEffect } from 'react';
import {
  Waves,
  Radio,
  Wifi,
  WifiOff,
  Bell,
  Volume2,
  VolumeX,
  UserCheck,
  Shield,
  Clock,
  Sparkles,
  ChevronDown,
  RefreshCw,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    currentRole,
    kpis,
    activeAlerts,
    wsConnected,
    isOfflineSimulated,
    offlineQueuedCount,
    isSyncing,
    audioAlertsEnabled,
    toggleOfflineSimulation,
    toggleAudioAlerts,
    switchRole,
    logout,
    navigate,
    refreshData,
  } = useApp();

  const [timeStr, setTimeStr] = useState<string>('');
  const [utcTimeStr, setUtcTimeStr] = useState<string>('');
  const [showRoleMenu, setShowRoleMenu] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false }));
      setUtcTimeStr(now.toUTCString().slice(17, 25) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'FIELD_OPERATOR', label: 'Field Operator', desc: 'Live monitoring, tracking & mission dispatch' },
    { role: 'ENVIRONMENTAL_OFFICER', label: 'Environmental Officer', desc: 'Hotspots, analytics & ecological compliance' },
    { role: 'CLEANUP_TEAM', label: 'Cleanup Team', desc: 'Field missions, evidence upload & recovery' },
    { role: 'ADMIN', label: 'Administrator', desc: 'System governance, devices & AI configuration' },
  ];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-black/[0.08]">
      {/* Brand & Mission Status */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2.5 text-left group transition-all"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#1C1C1B] text-[#F4F4F2] border border-black/10 group-hover:scale-105 transition-transform">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-sm tracking-tight text-[#1C1C1B] uppercase">OceanGuard</span>
              <span className="font-mono text-[10px] font-bold text-[#1C1C1B] bg-[#F4F4F2] px-1 py-0.5 rounded border border-black/10">
                AI
              </span>
            </div>
            <span className="text-[9px] text-[#71716E] font-mono tracking-widest uppercase opacity-75">Maritime Command</span>
          </div>
        </button>

        {/* Vertical Divider */}
        <div className="hidden lg:block h-5 w-px bg-black/10" />

        {/* Telemetry Status Badges */}
        <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
          {/* Camera Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F4F4F2] border border-black/[0.06] text-[#1C1C1B]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>CAM: <strong>14/15 ONLINE</strong></span>
          </div>

          {/* AI Inference Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F4F4F2] border border-black/[0.06] text-[#1C1C1B]">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            <span>AI: <strong>YOLO READY</strong></span>
          </div>

          {/* GPS Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F4F4F2] border border-black/[0.06] text-[#1C1C1B]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>GPS: <strong>RTK VALID</strong></span>
          </div>

          {/* WebSocket / Network State */}
          <div
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded border transition-colors ${
              isOfflineSimulated
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : wsConnected
                ? 'bg-[#F4F4F2] border-black/[0.06] text-neutral-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {isOfflineSimulated ? (
              <>
                <WifiOff className="w-3 h-3 text-rose-600" />
                <span>OFFLINE ({offlineQueuedCount} QUEUED)</span>
              </>
            ) : wsConnected ? (
              <>
                <Wifi className="w-3 h-3 text-emerald-600" />
                <span>WS LIVE</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3 h-3 text-amber-600 animate-spin" />
                <span>CONNECTING</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* UTC / Local Clock */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F4F4F2] border border-black/[0.06] text-xs font-mono text-[#1C1C1B]">
          <Clock className="w-3.5 h-3.5 text-[#71716E]" />
          <span>{timeStr}</span>
          <span className="text-black/20">|</span>
          <span className="text-[#71716E]">{utcTimeStr}</span>
        </div>

        {/* Offline Mode Simulation Button */}
        <button
          onClick={toggleOfflineSimulation}
          title={isOfflineSimulated ? 'Click to restore online connection' : 'Click to simulate vessel network disconnect'}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
            isOfflineSimulated
              ? 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm animate-pulse'
              : 'bg-[#F4F4F2] text-[#71716E] border-black/[0.06] hover:text-[#1C1C1B] hover:bg-[#E8E8E6]'
          }`}
        >
          {isOfflineSimulated ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isOfflineSimulated ? 'Offline Simulated' : 'Simulate Offline'}</span>
        </button>

        {/* Audio Alerts Toggle */}
        <button
          onClick={toggleAudioAlerts}
          title={audioAlertsEnabled ? 'Mute Alert Audio' : 'Unmute Alert Audio'}
          className={`p-1.5 rounded-lg border transition-colors ${
            audioAlertsEnabled
              ? 'bg-[#F4F4F2] text-[#1C1C1B] border-black/[0.08] hover:bg-[#E8E8E6]'
              : 'bg-[#F4F4F2] text-neutral-400 border-black/[0.06] hover:bg-[#E8E8E6]'
          }`}
        >
          {audioAlertsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Active Alerts Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="relative p-1.5 rounded-lg bg-[#F4F4F2] border border-black/[0.08] text-[#1C1C1B] hover:bg-[#E8E8E6] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {activeAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[9px] font-bold font-mono text-white bg-[#1C1C1B] rounded-full border border-[#FFFFFF] animate-marine-pulse">
              {activeAlerts.length}
            </span>
          )}
        </button>

        {/* Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#1C1C1B] text-[#F4F4F2] hover:bg-black transition-all text-xs font-semibold"
          >
            <Shield className="w-3.5 h-3.5 text-neutral-300" />
            <span className="hidden md:inline">{currentRole.replace(/_/g, ' ')}</span>
            <ChevronDown className="w-3 h-3 text-neutral-400" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-64 p-1.5 bg-[#FFFFFF] border border-black/10 rounded-xl shadow-xl z-50 animate-in fade-in duration-150">
              <div className="px-3 py-1.5 text-[9px] font-mono font-bold text-[#71716E] uppercase tracking-widest border-b border-black/[0.06]">
                Switch Operational Role
              </div>
              <div className="py-1 space-y-0.5">
                {roles.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => {
                      switchRole(r.role);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                      currentRole === r.role
                        ? 'bg-[#F4F4F2] text-[#1C1C1B] font-bold border border-black/[0.08]'
                        : 'text-[#71716E] hover:bg-[#F9F9F7] hover:text-[#1C1C1B]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{r.label}</span>
                      {currentRole === r.role && <span className="text-[9px] font-mono font-bold text-[#1C1C1B]">ACTIVE</span>}
                    </div>
                    <p className="text-[10px] text-[#71716E] font-normal mt-0.5">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#E8E8E6] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#E8E8E6] border border-black/10 flex items-center justify-center text-xs font-bold text-[#1C1C1B]">
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 p-2 bg-[#FFFFFF] border border-black/10 rounded-xl shadow-xl z-50">
              <div className="px-2 py-1.5 border-b border-black/[0.06]">
                <div className="text-xs font-bold text-[#1C1C1B]">{currentUser?.name}</div>
                <div className="text-[10px] text-[#71716E] font-mono truncate">{currentUser?.email}</div>
              </div>
              <div className="pt-1">
                <button
                  onClick={() => {
                    navigate('/settings');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs text-[#71716E] hover:text-[#1C1C1B] hover:bg-[#F4F4F2] rounded transition-colors"
                >
                  Operator Settings
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs text-rose-700 hover:bg-rose-50 rounded transition-colors flex items-center gap-1.5 mt-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
