import React, { useState } from 'react';
import {
  Settings,
  User,
  Volume2,
  Wifi,
  HardDrive,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    currentRole,
    audioAlertsEnabled,
    toggleAudioAlerts,
    isOfflineSimulated,
    toggleOfflineSimulation,
    resetDemoBaseline,
    addToast,
  } = useApp();

  const [streamRes, setStreamRes] = useState<string>('4K_UHD');
  const [themeMode, setThemeMode] = useState<string>('DARK_MARITIME');

  const handleSave = () => {
    addToast({
      title: 'Preferences Saved',
      message: 'Operator configuration written to local profile.',
      type: 'SUCCESS',
    });
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto font-sans">
      {/* Header */}
      <div className="pb-4 border-b border-black/[0.08]">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#1C1C1B]" />
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
            Operator Profile & Station Settings
          </h1>
        </div>
        <p className="text-xs text-[#71716E] mt-1">
          Configure local telemetry caching, optical resolution and audio alarm routing
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile Card */}
        <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#1C1C1B]" />
            <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Active Operator Credential
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
              <span className="text-[#71716E] block text-[10px] font-semibold">AUTHENTICATED OPERATOR</span>
              <span className="text-[#1C1C1B] font-bold">{currentUser?.name || 'Marcus Chen'}</span>
            </div>
            <div className="p-3 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
              <span className="text-[#71716E] block text-[10px] font-semibold">OPERATIONAL ROLE</span>
              <span className="text-[#1C1C1B] font-bold">{currentRole}</span>
            </div>
          </div>
        </div>

        {/* Audio & Video Controls */}
        <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#1C1C1B]" />
            <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Sensory Alarms & Video Stream Quality
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
              <div className="space-y-0.5">
                <span className="font-semibold text-[#1C1C1B] block">Critical Audio Alarm Buzzer</span>
                <span className="text-[#71716E] text-[11px]">
                  Plays harmonic marine sonar tone when debris risk score exceeds 80/100
                </span>
              </div>
              <button
                onClick={toggleAudioAlerts}
                className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-colors shadow-sm ${
                  audioAlertsEnabled
                    ? 'bg-[#1C1C1B] text-[#F4F4F2]'
                    : 'bg-[#E8E8E6] text-[#71716E]'
                }`}
              >
                {audioAlertsEnabled ? 'ENABLED' : 'MUTED'}
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
              <div className="space-y-0.5">
                <span className="font-semibold text-[#1C1C1B] block">Live Optical Stream Decoding</span>
                <span className="text-[#71716E] text-[11px]">Adaptive frame rate and resolution</span>
              </div>
              <select
                value={streamRes}
                onChange={(e) => setStreamRes(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] font-mono text-xs focus:outline-none shadow-sm"
              >
                <option value="4K_UHD">4K Ultra HD (60 FPS)</option>
                <option value="1080P">1080p FHD (Low Latency)</option>
                <option value="720P_ECO">720p Eco (Satellite Link)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Demo Baseline Reset */}
        <div className="p-5 rounded-xl border border-rose-200 bg-rose-50/30 space-y-3 text-xs shadow-sm">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="font-bold text-rose-800 font-mono uppercase tracking-wider block">
                Reset Hackathon Demo Sandbox State
              </span>
              <p className="text-[#71716E] text-[11px]">
                Restores in-memory database to initial state (1,284 detections, 21 high-risk incidents, 18 hotspots, 7 alerts).
              </p>
            </div>
            <button
              onClick={() => resetDemoBaseline()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-mono font-bold transition-colors shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset State</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
