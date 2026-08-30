import React from 'react';
import {
  Waves,
  ShieldAlert,
  Radar,
  LifeBuoy,
  BarChart3,
  Video,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Anchor,
  Compass,
  Cpu,
  Flame,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { navigate, runDemoScenarioStep } = useApp();

  return (
    <div className="min-h-screen bg-[#F0F6FA] text-[#0A1C30] flex flex-col font-sans selection:bg-sky-200 selection:text-sky-950">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 overflow-hidden border-b border-sky-900/10">
        <div className="relative max-w-5xl mx-auto text-center space-y-7">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-sky-900/15 text-[#0A1C30] text-xs font-mono font-medium shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Autonomous Maritime Environmental Defense</span>
          </div>

          {/* Main Title */}
          <div className="space-y-3 max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#0A1C30]">
              OceanGuard AI
            </h1>
            <p className="text-lg sm:text-xl font-normal text-[#4B6584] max-w-2xl mx-auto leading-relaxed">
              AI-powered marine debris detection, hydrodynamic risk monitoring, and autonomous cleanup coordination.
            </p>
          </div>

          <p className="text-xs sm:text-sm text-[#567394] max-w-2xl mx-auto leading-relaxed font-sans">
            A unified marine operations command center integrating real-time coastal optical feeds, multi-object YOLO tracking, deterministic hydrodynamic risk scoring, and end-to-end cleanup mission dispatch.
          </p>

          {/* Hero Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white font-semibold text-xs transition-all shadow-sm shadow-sky-950/20"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-300" />
            </button>

            <button
              onClick={() => runDemoScenarioStep(3)}
              className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FFFFFF] hover:bg-[#EBF3F9] text-[#0A1C30] border border-sky-900/15 font-semibold text-xs transition-all shadow-xs"
            >
              <Video className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Simulate Incident</span>
            </button>
          </div>

          {/* Interactive Simulation Frame Showcase */}
          <div className="relative max-w-4xl mx-auto mt-10 rounded-2xl border border-sky-900/15 bg-[#FFFFFF] shadow-sm overflow-hidden p-2">
            <div className="relative rounded-xl overflow-hidden aspect-video bg-[#051322] border border-sky-900/20 flex items-center justify-center">
              {/* Simulated Ocean Camera Feed */}
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1400&auto=format&fit=crop&q=80"
                alt="Simulated Maritime Sensor Stream"
                className="w-full h-full object-cover opacity-85"
              />

              {/* Grid HUD Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#051322]/70 via-transparent to-[#051322]/40 pointer-events-none" />

              {/* Bounding Box 1: Plastic Bottle */}
              <div className="absolute top-[32%] left-[28%] w-[16%] h-[18%] border-2 border-sky-400 bg-sky-400/20 rounded pointer-events-none">
                <div className="absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-sky-950 border border-sky-400 text-sky-200 font-mono text-[9px] font-bold">
                  Plastic Bottle 94% [TRACK-1028]
                </div>
              </div>

              {/* Bounding Box 2: Fishing Net */}
              <div className="absolute top-[46%] left-[54%] w-[28%] h-[24%] border-2 border-rose-500 bg-rose-500/25 rounded pointer-events-none">
                <div className="absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-200 font-mono text-[9px] font-bold">
                  Fishing Net 89% [TRACK #1042] • RISK 89
                </div>
              </div>

              {/* Bounding Box 3: Plastic Bag */}
              <div className="absolute top-[68%] left-[40%] w-[18%] h-[20%] border-2 border-amber-400 bg-amber-400/20 rounded pointer-events-none">
                <div className="absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-amber-950 border border-amber-400 text-amber-200 font-mono text-[9px] font-bold">
                  Plastic Bag 91% [TRACK-1040]
                </div>
              </div>

              {/* Top HUD Telemetry */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-sky-950/80 backdrop-blur-md border border-sky-400/20 text-xs font-mono text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>CAM-01 • 4K UHD SENSOR • 29.8 FPS</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-sky-950/80 backdrop-blur-md border border-sky-400/20 text-xs font-mono text-sky-100">
                  <span>GPS: 18.9452° N, 72.8210° E</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Product Loop Section */}
      <section className="py-16 px-4 border-b border-sky-900/10 bg-[#FFFFFF]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono tracking-wider text-[#567394] uppercase">
              Operational Pipeline
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0A1C30]">
              Deterministic AI Debris Resolution
            </h2>
            <p className="text-xs text-[#567394] max-w-xl mx-auto">
              From automated optical ingestion to verified ocean cleanup, closing the loop on marine waste.
            </p>
          </div>

          {/* 7-Step Pipeline Diagram */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { step: '01', title: 'CAPTURE', desc: 'Coastal PTZ cameras & UAV patrols', icon: <Video className="w-4 h-4 text-[#0284C7]" /> },
              { step: '02', title: 'AI DETECT', desc: 'YOLO object extraction & classification', icon: <Cpu className="w-4 h-4 text-[#0284C7]" /> },
              { step: '03', title: 'TRACK', desc: 'Drift velocity & bearing estimation', icon: <Compass className="w-4 h-4 text-[#0284C7]" /> },
              { step: '04', title: 'RISK SCORE', desc: 'Deterministic 0-100 hazard engine', icon: <ShieldAlert className="w-4 h-4 text-rose-600" /> },
              { step: '05', title: 'ALERT', desc: 'Automated broadcast to operators', icon: <Zap className="w-4 h-4 text-amber-600" /> },
              { step: '06', title: 'CLEANUP', desc: 'GPS-guided vessel mission dispatch', icon: <LifeBuoy className="w-4 h-4 text-[#0284C7]" /> },
              { step: '07', title: 'VERIFY', desc: 'Before/after imagery & KPI analytics', icon: <BarChart3 className="w-4 h-4 text-emerald-600" /> },
            ].map((st, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-[#F0F6FA] border border-sky-900/10 hover:border-sky-300 transition-all text-center space-y-2.5 flex flex-col items-center justify-between shadow-xs"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-mono text-[9px] text-[#567394] font-bold">{st.step}</span>
                  {st.icon}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#0A1C30] tracking-tight">{st.title}</div>
                  <p className="text-[10px] text-[#567394] leading-tight font-mono">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Major Capabilities Grid */}
      <section className="py-16 px-4 bg-[#F0F6FA]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono tracking-wider text-[#567394] uppercase">
              Core Modules
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#0A1C30]">
              Built for Maritime Authorities & Conservation Fleets
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Sensor Fusion Intelligence',
                desc: 'Combines optical 4K streams, thermal infrared, AIS vessel telemetry, and coastal radar into a unified live situational map.',
                icon: <Radar className="w-5 h-5 text-[#0284C7]" />,
                route: '/monitoring',
              },
              {
                title: 'Explainable Risk Engine',
                desc: 'Deterministic mathematical scoring based on debris volume, drift trajectory, cluster density, and marine habitat sensitivity.',
                icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
                route: '/detections',
              },
              {
                title: 'Hotspot Dynamics & Heatmaps',
                desc: 'Automated clustering identifying acute accumulation sinks and historical trend shifts across 18 monitored maritime sectors.',
                icon: <Flame className="w-5 h-5 text-amber-600" />,
                route: '/hotspots',
              },
              {
                title: 'Cleanup Workflow & Evidence',
                desc: 'Turn detections into scheduled missions, coordinate cleanup vessels, and log photographic before/after verification audits.',
                icon: <LifeBuoy className="w-5 h-5 text-[#0284C7]" />,
                route: '/cleanup',
              },
              {
                title: 'Role-Based Operational Access',
                desc: 'Tailored interfaces for Field Operators, Environmental Officers, Recovery Teams, and System Administrators.',
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
                route: '/login',
              },
              {
                title: 'Executive Reporting & Export',
                desc: 'Generate compliance-ready PDF, CSV, and JSON audit digests with automated environmental impact calculations.',
                icon: <BarChart3 className="w-5 h-5 text-[#0284C7]" />,
                route: '/reports',
              },
            ].map((cap, i) => (
              <div
                key={i}
                onClick={() => navigate(cap.route)}
                className="p-6 rounded-xl bg-[#FFFFFF] border border-sky-900/10 hover:border-sky-300 transition-all cursor-pointer group space-y-4 shadow-xs"
              >
                <div className="p-2.5 rounded-lg bg-[#EBF3F9] border border-sky-900/10 w-fit transition-colors group-hover:bg-[#DEECF6]">
                  {cap.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-[#0A1C30] group-hover:text-[#0284C7] transition-colors">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-[#567394] leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 border-t border-sky-900/10 bg-[#FFFFFF] text-center text-xs text-[#567394] font-mono">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Waves className="w-4 h-4 text-[#0284C7]" />
            <span className="text-[#0A1C30] font-bold">OceanGuard AI</span>
            <span>— Marine Environmental Defense Platform</span>
          </div>
          <div>Live Telemetry Feed Active</div>
        </div>
      </footer>
    </div>
  );
};
