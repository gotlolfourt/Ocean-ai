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
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-sky-950/10 shadow-xs shadow-sky-950/5">
      {/* Brand & Mission Status */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2.5 text-left group transition-all"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#0284C7] to-[#0A2540] text-white border border-sky-400/30 group-hover:scale-105 transition-transform shadow-xs">
            <Waves className="w-4 h-4 text-sky-100" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-sm tracking-tight text-[#0A1C30] uppercase">OceanGuard</span>
              <span className="font-mono text-[10px] font-bold text-sky-800 bg-sky-100/80 px-1 py-0.5 rounded border border-sky-300/60">
                AI
              </span>
            </div>
            <span className="text-[9px] text-[#567394] font-mono tracking-widest uppercase font-medium">Maritime Command</span>
          </div>
        </button>

        {/* Vertical Divider */}
        <div className="hidden lg:block h-5 w-px bg-sky-900/10" />

        {/* Telemetry Status Badges */}
        <div className="hidden md:flex items-center gap-2 text-[11px] font-mono">
          {/* Camera Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EBF3F9] border border-sky-900/10 text-[#0A1C30]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>CAM: <strong className="text-sky-950">14/15 ONLINE</strong></span>
          </div>

          {/* AI Inference Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EBF3F9] border border-sky-900/10 text-[#0A1C30]">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
            <span>AI: <strong className="text-sky-950">YOLO READY</strong></span>
          </div>

          {/* GPS Status */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EBF3F9] border border-sky-900/10 text-[#0A1C30]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>GPS: <strong className="text-sky-950">RTK VALID</strong></span>
          </div>

          {/* WebSocket / Network State */}
          <div
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border transition-colors ${
              isOfflineSimulated
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : wsConnected
                ? 'bg-[#EBF3F9] border-sky-900/10 text-sky-950'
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
                <span className="font-semibold text-emerald-900">WS LIVE</span>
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
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#EBF3F9] border border-sky-900/10 text-xs font-mono text-[#0A1C30]">
          <Clock className="w-3.5 h-3.5 text-[#567394]" />
          <span className="font-semibold">{timeStr}</span>
          <span className="text-sky-900/20">|</span>
          <span className="text-[#567394]">{utcTimeStr}</span>
        </div>

        {/* Offline Mode Simulation Button */}
        <button
          onClick={toggleOfflineSimulation}
          title={isOfflineSimulated ? 'Click to restore online connection' : 'Click to simulate vessel network disconnect'}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
            isOfflineSimulated
              ? 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm animate-pulse'
              : 'bg-[#EBF3F9] text-[#567394] border-sky-900/10 hover:text-[#0A1C30] hover:bg-[#DEECF6]'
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
              ? 'bg-[#EBF3F9] text-sky-900 border-sky-900/10 hover:bg-[#DEECF6]'
              : 'bg-[#EBF3F9] text-slate-400 border-sky-900/10 hover:bg-[#DEECF6]'
          }`}
        >
          {audioAlertsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Active Alerts Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="relative p-1.5 rounded-lg bg-[#EBF3F9] border border-sky-900/10 text-[#0A1C30] hover:bg-[#DEECF6] transition-colors"
        >
          <Bell className="w-4 h-4 text-sky-900" />
          {activeAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[9px] font-bold font-mono text-white bg-rose-600 rounded-full border border-white animate-marine-pulse shadow-xs">
              {activeAlerts.length}
            </span>
          )}
        </button>

        {/* Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0A2540] text-white hover:bg-[#0c3156] transition-all text-xs font-semibold shadow-xs"
          >
            <Shield className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden md:inline">{currentRole.replace(/_/g, ' ')}</span>
            <ChevronDown className="w-3 h-3 text-sky-300" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-64 p-1.5 bg-[#FFFFFF] border border-sky-900/15 rounded-xl shadow-xl z-50 animate-in fade-in duration-150">
              <div className="px-3 py-1.5 text-[9px] font-mono font-bold text-[#567394] uppercase tracking-widest border-b border-sky-900/10">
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
                        ? 'bg-[#EBF3F9] text-[#0A1C30] font-bold border border-sky-300'
                        : 'text-[#567394] hover:bg-[#F2F7FB] hover:text-[#0A1C30]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{r.label}</span>
                      {currentRole === r.role && <span className="text-[9px] font-mono font-bold text-[#0284C7]">ACTIVE</span>}
                    </div>
                    <p className="text-[10px] text-[#567394] font-normal mt-0.5">{r.desc}</p>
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
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#DEECF6] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#0284C7] to-[#0A2540] border border-sky-300/40 flex items-center justify-center text-xs font-bold text-white shadow-xs">
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 p-2 bg-[#FFFFFF] border border-sky-900/15 rounded-xl shadow-xl z-50">
              <div className="px-2 py-1.5 border-b border-sky-900/10">
                <div className="text-xs font-bold text-[#0A1C30]">{currentUser?.name}</div>
                <div className="text-[10px] text-[#567394] font-mono truncate">{currentUser?.email}</div>
              </div>
              <div className="pt-1">
                <button
                  onClick={() => {
                    navigate('/settings');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs text-[#567394] hover:text-[#0A1C30] hover:bg-[#EBF3F9] rounded transition-colors"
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
