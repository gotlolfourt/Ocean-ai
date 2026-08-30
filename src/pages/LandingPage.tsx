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
    <div className="min-h-screen bg-[#F4F4F2] text-[#1C1C1B] flex flex-col font-sans selection:bg-black/10 selection:text-black">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 overflow-hidden border-b border-black/[0.08]">
        <div className="relative max-w-5xl mx-auto text-center space-y-7">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-black/[0.08] text-[#1C1C1B] text-xs font-mono font-medium shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>Autonomous Maritime Environmental Defense</span>
          </div>

          {/* Main Title */}
          <div className="space-y-3 max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#1C1C1B]">
              OceanGuard AI
            </h1>
            <p className="text-lg sm:text-xl font-normal text-[#71716E] max-w-2xl mx-auto leading-relaxed">
              AI-powered marine debris detection, hydrodynamic risk monitoring, and autonomous cleanup coordination.
            </p>
          </div>

          <p className="text-xs sm:text-sm text-[#71716E] max-w-2xl mx-auto leading-relaxed font-sans">
            A unified marine operations command center integrating real-time coastal optical feeds, multi-object YOLO tracking, deterministic hydrodynamic risk scoring, and end-to-end cleanup mission dispatch.
          </p>

          {/* Hero Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] font-semibold text-xs transition-all shadow-sm"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => runDemoScenarioStep(3)}
              className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FFFFFF] hover:bg-[#E8E8E6] text-[#1C1C1B] border border-black/10 font-semibold text-xs transition-all shadow-sm"
            >
              <Video className="w-3.5 h-3.5 text-[#71716E]" />
              <span>Simulate Incident</span>
            </button>
          </div>

          {/* Interactive Simulation Frame Showcase */}
          <div className="relative max-w-4xl mx-auto mt-10 rounded-2xl border border-black/[0.08] bg-[#FFFFFF] shadow-sm overflow-hidden p-2">
            <div className="relative rounded-xl overflow-hidden aspect-video bg-[#1C1C1B] border border-black/10 flex items-center justify-center">
              {/* Simulated Ocean Camera Feed */}
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1400&auto=format&fit=crop&q=80"
                alt="Simulated Maritime Sensor Stream"
                className="w-full h-full object-cover opacity-80"
              />

              {/* Grid HUD Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 pointer-events-none" />

              {/* Bounding Box 1: Plastic Bottle */}
              <div className="absolute top-[32%] left-[28%] w-[16%] h-[18%] border-2 border-white bg-white/10 rounded pointer-events-none">
                <div className="absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-black text-white font-mono text-[9px] font-bold">
                  Plastic Bottle 94% [TRACK-1028]
                </div>
              </div>

              {/* Bounding Box 2: Fishing Net */}
              <div className="absolute top-[46%] left-[54%] w-[28%] h-[24%] border-2 border-rose-500 bg-rose-500/20 rounded pointer-events-none">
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
                <div className="flex items-center gap-2 px-3 py-1 rounded bg-black/75 border border-white/10 text-xs font-mono text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>CAM-01 • 4K UHD SENSOR • 29.8 FPS</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded bg-black/75 border border-white/10 text-xs font-mono text-white/90">
                  <span>GPS: 18.9452° N, 72.8210° E</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Product Loop Section */}
      <section className="py-16 px-4 border-b border-black/[0.08]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono tracking-wider text-[#71716E] uppercase">
              Operational Pipeline
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              Deterministic AI Debris Resolution
            </h2>
            <p className="text-xs text-[#71716E] max-w-xl mx-auto">
              From automated optical ingestion to verified ocean cleanup, closing the loop on marine waste.
            </p>
          </div>

          {/* 7-Step Pipeline Diagram */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { step: '01', title: 'CAPTURE', desc: 'Coastal PTZ cameras & UAV patrols', icon: <Video className="w-4 h-4 text-[#1C1C1B]" /> },
              { step: '02', title: 'AI DETECT', desc: 'YOLO object extraction & classification', icon: <Cpu className="w-4 h-4 text-[#1C1C1B]" /> },
              { step: '03', title: 'TRACK', desc: 'Drift velocity & bearing estimation', icon: <Compass className="w-4 h-4 text-[#1C1C1B]" /> },
              { step: '04', title: 'RISK SCORE', desc: 'Deterministic 0-100 hazard engine', icon: <ShieldAlert className="w-4 h-4 text-rose-600" /> },
              { step: '05', title: 'ALERT', desc: 'Automated broadcast to operators', icon: <Zap className="w-4 h-4 text-amber-600" /> },
              { step: '06', title: 'CLEANUP', desc: 'GPS-guided vessel mission dispatch', icon: <LifeBuoy className="w-4 h-4 text-[#1C1C1B]" /> },
              { step: '07', title: 'VERIFY', desc: 'Before/after imagery & KPI analytics', icon: <BarChart3 className="w-4 h-4 text-emerald-700" /> },
            ].map((st, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-[#FFFFFF] border border-black/[0.08] hover:border-black/30 transition-all text-center space-y-2.5 flex flex-col items-center justify-between shadow-sm"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-mono text-[9px] text-[#71716E] font-bold">{st.step}</span>
                  {st.icon}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#1C1C1B] tracking-tight">{st.title}</div>
                  <p className="text-[10px] text-[#71716E] leading-tight font-mono">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Major Capabilities Grid */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono tracking-wider text-[#71716E] uppercase">
              Core Modules
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              Built for Maritime Authorities & Conservation Fleets
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Sensor Fusion Intelligence',
                desc: 'Combines optical 4K streams, thermal infrared, AIS vessel telemetry, and coastal radar into a unified live situational map.',
                icon: <Radar className="w-5 h-5 text-[#1C1C1B]" />,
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
                icon: <LifeBuoy className="w-5 h-5 text-[#1C1C1B]" />,
                route: '/cleanup',
              },
              {
                title: 'Role-Based Operational Access',
                desc: 'Tailored interfaces for Field Operators, Environmental Officers, Recovery Teams, and System Administrators.',
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-700" />,
                route: '/login',
              },
              {
                title: 'Executive Reporting & Export',
                desc: 'Generate compliance-ready PDF, CSV, and JSON audit digests with automated environmental impact calculations.',
                icon: <BarChart3 className="w-5 h-5 text-[#1C1C1B]" />,
                route: '/reports',
              },
            ].map((cap, i) => (
              <div
                key={i}
                onClick={() => navigate(cap.route)}
                className="p-6 rounded-xl bg-[#FFFFFF] border border-black/[0.08] hover:border-black/30 transition-all cursor-pointer group space-y-4 shadow-sm"
              >
                <div className="p-2.5 rounded-lg bg-[#F4F4F2] border border-black/[0.06] w-fit transition-colors">
                  {cap.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-[#1C1C1B]">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-[#71716E] leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 border-t border-black/[0.08] bg-[#FFFFFF] text-center text-xs text-[#71716E] font-mono">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Waves className="w-4 h-4 text-[#1C1C1B]" />
            <span className="text-[#1C1C1B] font-bold">OceanGuard AI</span>
            <span>— Marine Environmental Defense Platform</span>
          </div>
          <div>Live Telemetry Feed Active</div>
        </div>
      </footer>
    </div>
  );
};

